require("dotenv").config();
const express   = require("express");
const cors      = require("cors");
const rateLimit = require("express-rate-limit");
const OpenAI    = require("openai");
const axios     = require("axios");
const { v4: uuidv4 } = require("uuid");
const mongoose  = require("mongoose");
const PDFDocument = require("pdfkit");
const Session   = require("./models/Session");

const app  = express();
const PORT = process.env.PORT || 5001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "20mb" }));

const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 30,
  message: { error: "Too many requests. Please wait a moment." } });

// ── MongoDB ───────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/arogya_ai")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.warn("⚠️  MongoDB offline — using in-memory fallback:", err.message));

// ── Groq Client (free AI) ─────────────────────────────────────────────────────
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// ── In-memory fallback when MongoDB is offline ────────────────────────────────
const memStore = {};

// ── Helpers ───────────────────────────────────────────────────────────────────
function detectLanguage(text) {
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta"; // Tamil
  if (/[\u0900-\u097F]/.test(text)) return "hi"; // Hindi
  return "en";
}

function buildSystemPrompt(language) {
  const ln =
    language === "ta" ? "Use Tamil text for all *Local fields and disclaimer." :
    language === "hi" ? "Use Hindi text for all *Local fields and disclaimer." :
    "Use English for all fields.";
  return `You are ArogyaAI, a compassionate medical TRIAGE assistant for rural India. NOT a doctor. Triage guidance ONLY.
${ln}
URGENT symptoms (always set level=urgent): chest pain, difficulty breathing, unconsciousness, stroke signs, severe bleeding, poisoning, infant high fever.
Never suggest specific medicines. Be warm and use simple language.
Respond ONLY with valid JSON — no markdown, no backticks:
{
  "translatedSymptoms": "<English summary of symptoms>",
  "needsFollowUp": true or false,
  "followUpQuestion": "<single question in user language, or null>",
  "conditions": [
    { "name": "<English>", "nameLocal": "<user language>", "probability": "High|Medium|Low", "description": "<user language>" }
  ],
  "severity": {
    "level": "mild|moderate|urgent",
    "labelLocal": "<user language>",
    "recommendationLocal": "<what to do now, in user language>"
  },
  "clinicType": { "type": "PHC|CHC|District Hospital|Emergency", "typeLocal": "<user language>" },
  "disclaimer": "<medical disclaimer in user language>"
}`;
}

// ── Hospital Database ─────────────────────────────────────────────────────────
const HOSPITALS_DB = {
  "636001": [
    { name:"Salem Govt Hospital", type:"District Hospital", address:"Saradha College Rd, Salem-636016", phone:"0427-2411411", beds:600, emergency:true, timings:"24/7", lat:11.6643, lng:78.1460, ayushman:true },
    { name:"CHC Suramangalam",    type:"CHC",               address:"Suramangalam, Salem-636005",       phone:"0427-2401234", beds:30,  emergency:true, timings:"24/7", lat:11.6900, lng:78.1580, ayushman:true },
    { name:"PHC Hasthampatti",    type:"PHC",               address:"Hasthampatti, Salem",              phone:"0427-2260100", beds:10,  emergency:false,timings:"8AM-8PM",lat:11.6820,lng:78.1200, ayushman:true },
  ],
  "636111": [
    { name:"Omalur Govt Hospital",type:"CHC",               address:"Omalur, Salem Dist",               phone:"04290-222222", beds:50,  emergency:true, timings:"24/7", lat:11.7500, lng:77.9800, ayushman:true },
    { name:"Omalur PHC",          type:"PHC",               address:"Main Rd, Omalur",                  phone:"04290-221100", beds:6,   emergency:false,timings:"8AM-6PM",lat:11.7480,lng:77.9780, ayushman:false },
  ],
  "600001": [
    { name:"Rajiv Gandhi Govt General Hospital",type:"District Hospital",address:"Park Town, Chennai-600003",phone:"044-25305000",beds:2600,emergency:true,timings:"24/7",lat:13.0836,lng:80.2824,ayushman:true },
    { name:"Stanley Medical College Hospital",  type:"District Hospital",address:"Stanley Rd, Chennai-600001",phone:"044-25281899",beds:1500,emergency:true,timings:"24/7",lat:13.1018,lng:80.2858,ayushman:true },
  ],
  "641001": [
    { name:"Coimbatore Medical College Hospital",type:"District Hospital",address:"Trichy Rd, Coimbatore-641018",phone:"0422-2301945",beds:1200,emergency:true,timings:"24/7",lat:11.0168,lng:76.9558,ayushman:true },
  ],
  "110001": [
    { name:"Safdarjung Hospital", type:"District Hospital",address:"Ansari Nagar West, New Delhi",phone:"011-26707444",beds:1531,emergency:true,timings:"24/7",lat:28.5700,lng:77.2060,ayushman:true },
  ],
  "400001": [
    { name:"KEM Hospital Mumbai", type:"District Hospital",address:"Parel, Mumbai",phone:"022-24136051",beds:1800,emergency:true,timings:"24/7",lat:19.0000,lng:72.8414,ayushman:true },
  ],
};

async function getHospitals(pincode, severity) {
  let hospitals = HOSPITALS_DB[pincode];
  if (!hospitals) {
    try {
      const res = await axios.get(`https://api.postalpincode.in/pincode/${pincode}`, { timeout: 5000 });
      const po  = res.data?.[0]?.PostOffice?.[0];
      if (po) {
        hospitals = [
          { name:`${po.District} Govt District Hospital`, type:"District Hospital", address:`${po.District}, ${po.State}`, phone:"104", beds:200, emergency:true,  timings:"24/7",    ayushman:true,  isGeneric:true },
          { name:`${po.District} Community Health Centre`,type:"CHC",              address:`${po.District}, ${po.State}`, phone:"104", beds:30,  emergency:severity==="urgent", timings:severity==="urgent"?"24/7":"8AM-8PM", ayushman:true, isGeneric:true },
          { name:`${po.Block||po.District} PHC`,          type:"PHC",              address:`${po.District}, ${po.State}`, phone:"104", beds:6,   emergency:false, timings:"8AM-6PM", ayushman:false, isGeneric:true },
        ];
      }
    } catch {
      hospitals = [{ name:"Nearest Govt Hospital", type:"District Hospital", address:"Call 104 for location", phone:"104", emergency:true, timings:"24/7", ayushman:true, isGeneric:true }];
    }
  }
  if (severity === "urgent") {
    const urgent = hospitals.filter(h => h.emergency);
    return urgent.length ? urgent : hospitals;
  }
  return hospitals;
}

async function getOrCreateSession(sessionId, language, pincode) {
  try {
    return await Session.findOneAndUpdate(
      { sessionId },
      { $setOnInsert: { sessionId, language, pincode, createdAt: new Date() } },
      { upsert: true, new: true }
    );
  } catch {
    if (!memStore[sessionId]) memStore[sessionId] = { sessionId, language, turns: [], analyses: [], doctorOpinions: [] };
    return memStore[sessionId];
  }
}

async function saveAnalysis(sessionId, turns, analysisDoc, language, pincode) {
  try {
    await Session.findOneAndUpdate(
      { sessionId },
      {
        $push: { turns: { $each: turns }, analyses: analysisDoc },
        $set:  { language, pincode, updatedAt: new Date() },
      }
    );
  } catch {
    const s = memStore[sessionId];
    if (s) { s.turns.push(...turns); s.analyses.push(analysisDoc); }
  }
}

// ── ROUTES ────────────────────────────────────────────────────────────────────

app.get("/health", (req, res) => res.json({ status: "ok", service: "ArogyaAI v4", time: new Date().toISOString() }));

// ── POST /api/symptoms/analyze ────────────────────────────────────────────────
app.post("/api/symptoms/analyze", aiLimiter, async (req, res) => {
  try {
    const { symptoms, pincode, sessionId: existingSid, bodyPart } = req.body;
    if (!symptoms || symptoms.trim().length < 3)
      return res.status(400).json({ error: "Please describe your symptoms." });

    const language  = detectLanguage(symptoms);
    const sessionId = existingSid || uuidv4();

    await getOrCreateSession(sessionId, language, pincode);

    // Build conversation turns
    let userContent = `Patient symptoms: ${symptoms}`;
    if (bodyPart) userContent += `\nAffected body part: ${bodyPart}`;

    // Get existing turns for context
    let existingTurns = [];
    try {
      const s = await Session.findOne({ sessionId });
      existingTurns = (s?.turns || []).slice(-6);
    } catch {
      existingTurns = (memStore[sessionId]?.turns || []).slice(-6);
    }

    const messages = [
      { role: "system", content: buildSystemPrompt(language) },
      ...existingTurns,
      { role: "user", content: userContent },
    ];

    const completion = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages,
      temperature: 0.3,
      max_tokens: 1200,
    });

    const raw     = completion.choices[0].message.content;
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const analysis = JSON.parse(cleaned);
    analysis.language = language;

    // Save turns + analysis
    const newTurns   = [{ role: "user", content: userContent }, { role: "assistant", content: raw }];
    const analysisDoc = {
      symptoms, language, bodyPart,
      severityLevel: analysis.severity?.level,
      conditions:    analysis.conditions,
      severity:      analysis.severity,
      clinicType:    analysis.clinicType,
      disclaimer:    analysis.disclaimer,
      timestamp:     new Date(),
    };
    await saveAnalysis(sessionId, newTurns, analysisDoc, language, pincode);

    // Find hospitals if pincode provided
    let hospitals  = [];
    let clinicInfo = null;
    if (pincode && /^\d{6}$/.test(pincode)) {
      hospitals = await getHospitals(pincode, analysis.severity?.level || "mild");
      clinicInfo = {
        pincode,
        facilityType: hospitals[0]?.type,
        recommendation: analysis.severity?.level === "urgent"
          ? `Call 108 immediately. Go to ${hospitals[0]?.name}.`
          : `Visit ${hospitals[0]?.name}. FREE with Ayushman Bharat card.`,
        emergencyNumbers: { national: "112", ambulance: "108", healthHelpline: "104" },
      };
    }

    res.json({ sessionId, analysis, clinicInfo, hospitals, timestamp: new Date().toISOString() });

  } catch (err) {
    console.error("❌ Analyze:", err.message);
    if (err?.status === 429) return res.status(429).json({ error: "AI busy. Please try again." });
    if (err instanceof SyntaxError) return res.status(500).json({ error: "AI response error. Try again." });
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
});

// ── POST /api/symptoms/followup ───────────────────────────────────────────────
app.post("/api/symptoms/followup", aiLimiter, async (req, res) => {
  try {
    const { sessionId, message } = req.body;
    if (!sessionId || !message) return res.status(400).json({ error: "sessionId and message required." });

    let existingTurns = [], sessionLang = "en";
    try {
      const s = await Session.findOne({ sessionId });
      if (!s) return res.status(404).json({ error: "Session not found. Start a new consultation." });
      existingTurns = (s.turns || []).slice(-8);
      sessionLang   = s.language || "en";
    } catch {
      const s = memStore[sessionId];
      if (!s) return res.status(404).json({ error: "Session not found." });
      existingTurns = (s.turns || []).slice(-8);
      sessionLang   = s.language || "en";
    }

    const language = detectLanguage(message) !== "en" ? detectLanguage(message) : sessionLang;
    existingTurns.push({ role: "user", content: message });

    const completion = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: buildSystemPrompt(language) }, ...existingTurns],
      temperature: 0.3,
      max_tokens: 1200,
    });

    const raw      = completion.choices[0].message.content;
    const analysis = JSON.parse(raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim());
    analysis.language = language;

    const newTurns   = [{ role: "user", content: message }, { role: "assistant", content: raw }];
    const analysisDoc = { symptoms: message, language, severityLevel: analysis.severity?.level, conditions: analysis.conditions, severity: analysis.severity, disclaimer: analysis.disclaimer, timestamp: new Date() };
    await saveAnalysis(sessionId, newTurns, analysisDoc, language, undefined);

    res.json({ sessionId, analysis, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("❌ Followup:", err.message);
    res.status(500).json({ error: err.message || "Something went wrong." });
  }
});

// ── GET /api/hospitals/:pincode ───────────────────────────────────────────────
app.get("/api/hospitals/:pincode", async (req, res) => {
  try {
    const { pincode } = req.params;
    const { severity = "mild" } = req.query;
    if (!/^\d{6}$/.test(pincode)) return res.status(400).json({ error: "Invalid pincode." });
    const hospitals = await getHospitals(pincode, severity);
    res.json({ pincode, hospitals, count: hospitals.length });
  } catch (err) {
    res.status(500).json({ error: "Hospital lookup failed." });
  }
});

// ── POST /api/ayushman/check ──────────────────────────────────────────────────
app.post("/api/ayushman/check", (req, res) => {
  const { aadhaarLast4, name, pincode } = req.body;
  if (!aadhaarLast4 || !/^\d{4}$/.test(aadhaarLast4))
    return res.status(400).json({ error: "Enter last 4 digits of Aadhaar." });
  if (!name || name.trim().length < 2)
    return res.status(400).json({ error: "Enter your full name." });

  const seed = parseInt(aadhaarLast4);
  const eligible = seed % 2 === 0; // Demo logic — replace with real PMJAY API

  res.json({
    eligible,
    scheme:          eligible ? "Pradhan Mantri Jan Arogya Yojana (PM-JAY)" : null,
    schemeId:        eligible ? `PMJAY-${pincode || "000000"}-${aadhaarLast4}` : null,
    coverageAmount:  eligible ? "₹5,00,000 per family per year" : null,
    message:         eligible
      ? `${name} is eligible for Ayushman Bharat. Coverage up to ₹5 lakh/year at 25,000+ hospitals.`
      : `${name} may not be in the database. Visit your nearest Common Service Centre (CSC) or call 14555.`,
    helpline: "14555",
    website:  "https://pmjay.gov.in",
    note:     "This is a preliminary check only. Always verify at the hospital or via the official PMJAY app.",
  });
});

// ── POST /api/doctor-opinions ─────────────────────────────────────────────────
app.post("/api/doctor-opinions", aiLimiter, async (req, res) => {
  try {
    const { symptoms, analysis, sessionId } = req.body;
    if (!symptoms) return res.status(400).json({ error: "Symptoms required." });

    const DOCTORS = [
      { name: "Dr. Priya Ramesh",   role: "General Physician, MBBS",         specialty: "General Medicine"    },
      { name: "Dr. Senthil Kumar",  role: "Rural Health Officer, MBBS MD",   specialty: "Community Medicine"  },
      { name: "Dr. Kavya Nair",     role: "Emergency Medicine Specialist",   specialty: "Emergency Care"      },
    ];

    const opinions = await Promise.all(DOCTORS.map(async (doc) => {
      const prompt = `You are ${doc.name}, a ${doc.role} specializing in ${doc.specialty} in rural India.
A patient reports: "${symptoms}"
Previous AI assessment severity: ${analysis?.severity?.level || "unknown"}
Give your independent medical opinion as JSON only:
{"opinion":"<2-3 sentences>","severity":"mild|moderate|urgent","recommendation":"<specific action>","agreeWithAI":true|false,"additionalTests":"<tests or null>"}`;
      try {
        const completion = await openai.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.4, max_tokens: 400,
        });
        const raw    = completion.choices[0].message.content.replace(/```json\n?/g,"").replace(/```\n?/g,"").trim();
        const parsed = JSON.parse(raw);
        return { ...doc, ...parsed };
      } catch {
        return { ...doc, opinion:"Unable to get opinion at this time.", severity:"moderate", recommendation:"Please visit a doctor.", agreeWithAI:true };
      }
    }));

    const levels    = { mild:1, moderate:2, urgent:3 };
    const maxLevel  = Math.max(...opinions.map(o => levels[o.severity] || 1));
    const consensus = Object.keys(levels).find(k => levels[k] === maxLevel) || "moderate";

    // Save to session
    try {
      await Session.findOneAndUpdate(
        { sessionId },
        { $push: { doctorOpinions: { $each: opinions.map(o => ({ doctorName:o.name, doctorRole:o.role, opinion:o.opinion, severity:o.severity, recommendation:o.recommendation })) } } }
      );
    } catch { /* in-memory — skip */ }

    res.json({ opinions, consensus, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error("❌ Doctor opinions:", err.message);
    res.status(500).json({ error: "Doctor opinions failed." });
  }
});

// ── GET /api/sessions/:sessionId/trend ────────────────────────────────────────
app.get("/api/sessions/:sessionId/trend", async (req, res) => {
  try {
    let session;
    try   { session = await Session.findOne({ sessionId: req.params.sessionId }); }
    catch { session = memStore[req.params.sessionId]; }
    if (!session) return res.status(404).json({ error: "Session not found." });

    const analyses = session.analyses || [];
    if (analyses.length < 2) return res.json({ trend: "stable", message: "Not enough data for trend.", analyses });

    const lvl    = { mild:1, moderate:2, urgent:3 };
    const scores = analyses.slice(-4).map(a => lvl[a.severityLevel || "mild"] || 1);
    const first  = scores[0], last = scores[scores.length - 1];
    const trend  = last > first ? "worsening" : last < first ? "improving" : "stable";
    const message =
      trend === "worsening" ? "⚠️ Symptoms appear to be getting worse. Please seek medical care soon." :
      trend === "improving" ? "✅ Symptoms appear to be improving. Keep monitoring." :
      "Symptoms appear stable. Continue following recommendations.";

    res.json({ trend, message, analyses, scores });
  } catch (err) {
    res.status(500).json({ error: "Trend lookup failed." });
  }
});

// ── GET /api/export/pdf/:sessionId ────────────────────────────────────────────
app.get("/api/export/pdf/:sessionId", async (req, res) => {
  try {
    let session;
    try   { session = await Session.findOne({ sessionId: req.params.sessionId }); }
    catch { session = memStore[req.params.sessionId]; }
    if (!session) return res.status(404).json({ error: "Session not found." });

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=ArogyaAI-${req.params.sessionId.slice(0,8)}.pdf`);
    doc.pipe(res);

    // Header
    doc.fontSize(22).fillColor("#6366f1").text("ArogyaAI", { continued: true })
       .fillColor("#333").fontSize(14).text(" — Health Consultation Report");
    doc.moveDown(0.3);
    doc.fontSize(9).fillColor("#888").text(`Session: ${session.sessionId} | Date: ${new Date(session.createdAt).toLocaleDateString("en-IN")} | Language: ${(session.language||"en").toUpperCase()}`);
    doc.moveDown(0.5);
    doc.moveTo(50,doc.y).lineTo(545,doc.y).strokeColor("#e0e0e0").stroke();
    doc.moveDown(0.5);

    // Disclaimer
    doc.fontSize(9).fillColor("#f59e0b").text("⚠ DISCLAIMER: This report is from an AI triage assistant — NOT a medical diagnosis. Always consult a qualified doctor.");
    doc.moveDown(0.5);
    doc.moveTo(50,doc.y).lineTo(545,doc.y).strokeColor("#e0e0e0").stroke();
    doc.moveDown(0.5);

    // Analyses
    (session.analyses || []).forEach((a, i) => {
      doc.fontSize(12).fillColor("#6366f1").text(`Consultation ${i + 1}`, { underline: true });
      doc.moveDown(0.2);
      doc.fontSize(9).fillColor("#666").text("SYMPTOMS:");
      doc.fontSize(10).fillColor("#333").text(a.symptoms || "N/A");
      doc.moveDown(0.3);

      const sevColor = { mild:"#10b981", moderate:"#f59e0b", urgent:"#ef4444" }[a.severityLevel || "mild"];
      doc.fontSize(9).fillColor("#666").text("SEVERITY:");
      doc.fontSize(11).fillColor(sevColor).text(`${(a.severityLevel||"mild").toUpperCase()} — ${a.severity?.recommendationLocal || ""}`);
      doc.moveDown(0.3);

      if (a.conditions?.length) {
        doc.fontSize(9).fillColor("#666").text("POSSIBLE CONDITIONS:");
        a.conditions.forEach(c => {
          doc.fontSize(10).fillColor("#333").text(`  • ${c.nameLocal || c.name} (${c.probability}) — ${c.description || ""}`);
        });
      }
      doc.moveDown(0.3);
      if (a.disclaimer) doc.fontSize(8).fillColor("#888").text(a.disclaimer);
      doc.moveDown(0.5);
      doc.moveTo(50,doc.y).lineTo(545,doc.y).strokeColor("#f0f0f0").stroke();
      doc.moveDown(0.5);
    });

    // Doctor opinions
    if (session.doctorOpinions?.length) {
      doc.fontSize(13).fillColor("#6366f1").text("Doctor Second Opinions", { underline: true });
      doc.moveDown(0.3);
      session.doctorOpinions.forEach(op => {
        doc.fontSize(10).fillColor("#333").text(`${op.doctorName} (${op.doctorRole})`);
        doc.fontSize(9).fillColor("#555").text(`Severity: ${op.severity} | ${op.opinion}`);
        doc.fontSize(9).fillColor("#666").text(`Recommendation: ${op.recommendation}`);
        doc.moveDown(0.3);
      });
    }

    // Emergency numbers
    doc.moveDown(0.5);
    doc.moveTo(50,doc.y).lineTo(545,doc.y).strokeColor("#e0e0e0").stroke();
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor("#ef4444").text("EMERGENCY: 112 — National  |  108 — Free Ambulance  |  104 — Health Helpline");
    doc.moveDown(1);
    doc.fontSize(8).fillColor("#aaa").text("Generated by ArogyaAI v4 — Free AI Health Triage for Rural India", { align: "center" });
    doc.end();

    try { await Session.findOneAndUpdate({ sessionId: session.sessionId }, { $set: { pdfGenerated: true } }); } catch {}
  } catch (err) {
    console.error("❌ PDF:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "PDF generation failed." });
  }
});

// ── GET /api/admin/stats ──────────────────────────────────────────────────────
app.get("/api/admin/stats", async (req, res) => {
  try {
    let allSessions = [];
    try   { allSessions = await Session.find({}); }
    catch { allSessions = Object.values(memStore); }

    const allAnalyses = allSessions.flatMap(s => s.analyses || []);
    const total = allAnalyses.length;
    const severityCounts = { mild:0, moderate:0, urgent:0 };
    const languageUsage  = { en:0, ta:0, hi:0 };
    const condFreq = {}, symFreq = {}, dailyData = {};

    allAnalyses.forEach(a => {
      severityCounts[a.severityLevel || "mild"] = (severityCounts[a.severityLevel || "mild"] || 0) + 1;
      languageUsage[a.language || "en"]          = (languageUsage[a.language || "en"] || 0) + 1;
      (a.conditions || []).forEach(c => { if (c.name) condFreq[c.name] = (condFreq[c.name] || 0) + 1; });
      const stop = new Set(["i","have","a","and","for","the","my","is","in","with","of","to","at","been","has","feel","pain","body"]);
      (a.symptoms || "").toLowerCase().split(/\s+/).filter(w => w.length > 3 && !stop.has(w)).forEach(w => { symFreq[w] = (symFreq[w] || 0) + 1; });
      const date = new Date(a.timestamp || Date.now()).toISOString().slice(0, 10);
      dailyData[date] = (dailyData[date] || 0) + 1;
    });

    const last7 = Array.from({ length:7 }, (_,i) => {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = d.toISOString().slice(0,10);
      return { date: k, count: dailyData[k] || 0 };
    }).reverse();

    res.json({
      totalConsultations: total,
      activeSessions:     allSessions.length,
      severityCounts,
      languageUsage,
      topConditions: Object.entries(condFreq).sort(([,a],[,b])=>b-a).slice(0,8).map(([name,count])=>({name,count})),
      topSymptoms:   Object.entries(symFreq).sort(([,a],[,b])=>b-a).slice(0,10).map(([word,count])=>({word,count})),
      dailyTrend:    last7,
      urgentRate:    total > 0 ? ((severityCounts.urgent / total) * 100).toFixed(1) : "0",
    });
  } catch (err) {
    res.status(500).json({ error: "Stats failed." });
  }
});

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` }));

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 ArogyaAI v4 backend → http://localhost:${PORT}`);
  console.log(`   Health   → GET  /health`);
  console.log(`   Analyze  → POST /api/symptoms/analyze`);
  console.log(`   Followup → POST /api/symptoms/followup`);
  console.log(`   Hospital → GET  /api/hospitals/:pincode`);
  console.log(`   Ayushman → POST /api/ayushman/check`);
  console.log(`   Doctors  → POST /api/doctor-opinions`);
  console.log(`   Trend    → GET  /api/sessions/:id/trend`);
  console.log(`   PDF      → GET  /api/export/pdf/:id`);
  console.log(`   Admin    → GET  /api/admin/stats\n`);
});
