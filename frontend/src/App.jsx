import React, { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import "./App.css";

// ── API ───────────────────────────────────────────────────────────────────────
const api = axios.create({ baseURL: "/api", timeout: 40000 });
const getSessionId = () => localStorage.getItem("arogyaSessionId");
const setSessionId = id => localStorage.setItem("arogyaSessionId", id);
function announce(msg) {
  const el = document.getElementById("sr-announcer");
  if (el) { el.textContent = ""; setTimeout(() => { el.textContent = msg; }, 80); }
}

// ── i18n ──────────────────────────────────────────────────────────────────────
const T = {
  en: {
    appName:"ArogyaAI", tagline:"AI Health Triage · Rural India",
    analyzeBtn:"Analyze Symptoms", loading:"Analyzing...",
    sympPh:"Describe your symptoms in detail... e.g. I have fever 102°F, headache and body pain for 2 days",
    pinPh:"Enter pincode to find nearby hospitals",
    newConsult:"New Consultation",
    condTitle:"Possible Conditions", clinicTitle:"Nearest Hospital",
    disclaimer:"ArogyaAI is NOT a doctor. Always consult a qualified medical professional.",
    mild:"Mild", moderate:"Moderate", urgent:"URGENT",
    high:"High", medium:"Medium", low:"Low",
    followUpQ:"Doctor Follow-up", followUpPh:"Type your answer...", send:"Send",
    doctorOpinions:"Get Doctor Second Opinions", gettingOpinions:"Getting opinions...",
    consensus:"Medical Consensus",
    exportPDF:"Download PDF Report",
    findHospital:"Find Hospital", ayushmanCheck:"Ayushman Check", adminDash:"Dashboard",
    searchHosp:"Find Hospitals", checkElig:"Check Eligibility",
    largeText:"Large Text", normalText:"Normal Text",
    offline:"Offline — Limited features. Emergency: 108",
    worsening:"Symptoms Worsening", improving:"Symptoms Improving", stable:"Symptoms Stable",
    voiceHint:"Speak in English, Tamil or Hindi",
  },
  ta: {
    appName:"ஆரோக்யாAI", tagline:"AI உடல்நல வழிகாட்டி · கிராமப்புற இந்தியா",
    analyzeBtn:"பகுப்பாய்வு செய்க", loading:"பகுப்பாய்வு...",
    sympPh:"உங்கள் அறிகுறிகளை விவரமாக சொல்லுங்கள்... உ.ம்: 2 நாட்களாக 102°F காய்ச்சல் மற்றும் தலைவலி",
    pinPh:"அருகிலுள்ள மருத்துவமனை தேட பின்கோட் உள்ளிடுங்கள்",
    newConsult:"புதிய ஆலோசனை",
    condTitle:"சாத்தியமான நோய்கள்", clinicTitle:"அருகிலுள்ள மருத்துவமனை",
    disclaimer:"ஆரோக்யாAI மருத்துவர் அல்ல. எப்போதும் தகுதிவாய்ந்த மருத்துவரை அணுகுங்கள்.",
    mild:"லேசானது", moderate:"நடுத்தரம்", urgent:"அவசரம்",
    high:"அதிகம்", medium:"நடுத்தரம்", low:"குறைவு",
    followUpQ:"மருத்துவர் கேள்வி", followUpPh:"உங்கள் பதிலை தட்டச்சு செய்யுங்கள்...", send:"அனுப்பு",
    doctorOpinions:"மருத்துவர் இரண்டாவது கருத்து", gettingOpinions:"கருத்துகள் பெறுகிறோம்...",
    consensus:"மருத்துவ ஒருமித்த கருத்து",
    exportPDF:"PDF அறிக்கை பதிவிறக்கம்",
    findHospital:"மருத்துவமனை தேட", ayushmanCheck:"ஆயுஷ்மான் சரிபார்க்க", adminDash:"டாஷ்போர்டு",
    searchHosp:"மருத்துவமனை தேடு", checkElig:"தகுதி சரிபார்க்க",
    largeText:"பெரிய எழுத்து", normalText:"சாதாரண எழுத்து",
    offline:"இணைப்பு இல்லை — அவசரம்: 108",
    worsening:"அறிகுறிகள் மோசமாகின்றன", improving:"அறிகுறிகள் சுகமாகின்றன", stable:"அறிகுறிகள் நிலையானவை",
    voiceHint:"தமிழில் பேசுங்கள்",
  },
  hi: {
    appName:"आरोग्यAI", tagline:"AI स्वास्थ्य मार्गदर्शक · ग्रामीण भारत",
    analyzeBtn:"लक्षणों का विश्लेषण करें", loading:"विश्लेषण हो रहा है...",
    sympPh:"अपने लक्षण विस्तार से बताइए... जैसे: 2 दिनों से 102°F बुखार और सिरदर्द",
    pinPh:"नज़दीकी अस्पताल खोजने के लिए पिनकोड दर्ज करें",
    newConsult:"नई परामर्श",
    condTitle:"संभावित बीमारियां", clinicTitle:"नजदीकी अस्पताल",
    disclaimer:"आरोग्यAI डॉक्टर नहीं है। हमेशा योग्य चिकित्सक से परामर्श करें।",
    mild:"हल्का", moderate:"मध्यम", urgent:"तत्काल",
    high:"अधिक", medium:"मध्यम", low:"कम",
    followUpQ:"डॉक्टर का सवाल", followUpPh:"अपना जवाब टाइप करें...", send:"भेजें",
    doctorOpinions:"डॉक्टरों की दूसरी राय लें", gettingOpinions:"राय ले रहे हैं...",
    consensus:"चिकित्सा सहमति",
    exportPDF:"PDF रिपोर्ट डाउनलोड करें",
    findHospital:"अस्पताल खोजें", ayushmanCheck:"आयुष्मान जांचें", adminDash:"डैशबोर्ड",
    searchHosp:"अस्पताल खोजें", checkElig:"पात्रता जांचें",
    largeText:"बड़ा अक्षर", normalText:"सामान्य अक्षर",
    offline:"ऑफलाइन — आपातकाल: 108",
    worsening:"लक्षण बिगड़ रहे हैं", improving:"लक्षण सुधर रहे हैं", stable:"लक्षण स्थिर हैं",
    voiceHint:"हिंदी में बोलें",
  },
};

// ── Icons ─────────────────────────────────────────────────────────────────────
const Ic = {
  Heart:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  Mic:      ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
  Send:     ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  MapPin:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Hospital: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 12h6"/><path d="M12 9v6"/></svg>,
  Phone:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4a2 2 0 0 1 1.99-2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.3a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  Shield:   ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Check:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  Alert:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  Globe:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  Back:     ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  Activity: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  Sparkles: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.88 5.76a1 1 0 0 0 .95.69h6.07l-4.91 3.57a1 1 0 0 0-.36 1.11L17.5 20l-4.91-3.57a1 1 0 0 0-1.18 0L6.5 20l1.87-5.87a1 1 0 0 0-.36-1.11L3.1 9.45h6.07a1 1 0 0 0 .95-.69L12 3z"/></svg>,
  Info:     ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
  Download: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  Users:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  BarChart: ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  TrendUp:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  TrendDn:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>,
  Clock:    ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Bed:      ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  Star:     ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  WifiOff:  ()=><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>,
  TextSize: ()=><svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><text x="2" y="17" fontSize="15" fontWeight="bold">A</text><text x="13" y="20" fontSize="10">A</text></svg>,
};

const PAGE = { HOME:"home", HOSPITALS:"hospitals", AYUSHMAN:"ayushman", ADMIN:"admin" };

// ── Hospital Finder Page ──────────────────────────────────────────────────────
function HospitalsPage({ t, onBack }) {
  const [pin, setPin]       = useState("");
  const [sev, setSev]       = useState("mild");
  const [hospitals, setH]   = useState([]);
  const [loading, setL]     = useState(false);
  const [searched, setSrch] = useState(false);
  const [error, setE]       = useState("");
  const tColor = {"District Hospital":"#ef4444","CHC":"#f59e0b","PHC":"#10b981"};

  const search = async () => {
    if (!/^\d{6}$/.test(pin)) { setE("Enter a valid 6-digit pincode."); return; }
    setL(true); setE(""); setH([]); setSrch(false);
    announce("Searching for hospitals...");
    try {
      const { data } = await api.get(`/hospitals/${pin}?severity=${sev}`);
      setH(data.hospitals || []); setSrch(true);
      announce(`Found ${data.hospitals?.length || 0} hospitals`);
    } catch(e){ setE(e.response?.data?.error || "Lookup failed. Try again."); }
    finally { setL(false); }
  };

  return (
    <div className="page-wrap">
      <button className="page-back" onClick={onBack}><Ic.Back /> Back</button>
      <div className="page-hero">
        <div className="page-icon" style={{background:"linear-gradient(135deg,#06b6d4,#6366f1)"}}><Ic.Hospital /></div>
        <h2 className="page-title">Government Hospital Finder</h2>
        <p className="page-sub">Find free PHC · CHC · District Hospitals near you</p>
      </div>
      <div className="search-card glass-card">
        <div className="search-row">
          <div className="ff">
            <label className="flbl" htmlFor="h-pin"><Ic.MapPin /> Pincode</label>
            <input id="h-pin" className="sinp" type="text" inputMode="numeric" maxLength={6}
              value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))}
              placeholder="e.g. 636001" onKeyDown={e=>e.key==="Enter"&&search()} />
          </div>
          <div className="ff">
            <label className="flbl" htmlFor="h-sev"><Ic.Activity /> Urgency</label>
            <select id="h-sev" className="ssel" value={sev} onChange={e=>setSev(e.target.value)}>
              <option value="mild">Mild — Any hospital</option>
              <option value="moderate">Moderate — CHC or above</option>
              <option value="urgent">Urgent — Emergency only</option>
            </select>
          </div>
        </div>
        {error && <div className="err-box" role="alert"><Ic.Alert />{error}</div>}
        <button className="srch-btn" onClick={search} disabled={loading}>
          {loading ? <><span className="bsp"/> Searching...</> : <><Ic.MapPin /> {t.searchHosp}</>}
        </button>
      </div>
      <div className="emerg-strip glass-card">
        <a href="tel:112" className="eitem red"><Ic.Phone/><div><strong>112</strong><span>Emergency</span></div></a>
        <a href="tel:108" className="eitem amber"><Ic.Phone/><div><strong>108</strong><span>Ambulance</span></div></a>
        <a href="tel:104" className="eitem blue"><Ic.Phone/><div><strong>104</strong><span>Health Line</span></div></a>
      </div>
      {searched && !hospitals.length && !loading && (
        <div className="empty-state glass-card"><Ic.Info/><p>No hospitals found. Try a nearby pincode or call 104.</p></div>
      )}
      {hospitals.map((h,i)=>(
        <div key={i} className="hosp-card glass-card" style={{animationDelay:`${i*0.07}s`}}>
          <div className="hosp-hdr">
            <span className="htype" style={{color:tColor[h.type]||"#a5b4fc",background:`${tColor[h.type]||"#6366f1"}22`}}>{h.type}</span>
            {h.emergency && <span className="htag emg-tag">24/7 Emergency</span>}
            {h.ayushman  && <span className="htag ab-tag"><Ic.Shield/> Ayushman</span>}
            {h.isGeneric && <span className="htag gen-tag">Estimated</span>}
          </div>
          <h3 className="hname">{h.name}</h3>
          <p className="haddr"><Ic.MapPin/>{h.address}</p>
          <div className="hmeta">
            {h.phone   && <span className="hmi"><Ic.Phone/><a href={`tel:${h.phone}`}>{h.phone}</a></span>}
            {h.beds    && <span className="hmi"><Ic.Bed/>{h.beds} beds</span>}
            {h.timings && <span className="hmi"><Ic.Clock/>{h.timings}</span>}
          </div>
          <div className="hacts">
            {h.lat  && <a href={`https://maps.google.com/?q=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer" className="hbtn map-btn"><Ic.MapPin/> Maps</a>}
            {h.phone&& <a href={`tel:${h.phone}`} className="hbtn call-btn"><Ic.Phone/> Call</a>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Ayushman Page ─────────────────────────────────────────────────────────────
function AyushmanPage({ t, onBack }) {
  const [f, setF]       = useState({name:"",aadhaarLast4:"",pincode:""});
  const [result, setR]  = useState(null);
  const [loading, setL] = useState(false);
  const [error, setE]   = useState("");

  const check = async () => {
    if (!f.name.trim()) { setE("Enter your full name."); return; }
    if (!/^\d{4}$/.test(f.aadhaarLast4)) { setE("Enter last 4 digits of Aadhaar."); return; }
    setL(true); setE(""); setR(null);
    try {
      const { data } = await api.post("/ayushman/check", f);
      setR(data);
      announce(data.eligible ? "Eligible for Ayushman Bharat" : "Not found in database");
    } catch(e){ setE(e.response?.data?.error || "Check failed."); }
    finally { setL(false); }
  };

  return (
    <div className="page-wrap">
      <button className="page-back" onClick={onBack}><Ic.Back /> Back</button>
      <div className="page-hero">
        <div className="page-icon" style={{background:"linear-gradient(135deg,#10b981,#06b6d4)"}}><Ic.Shield /></div>
        <h2 className="page-title">Ayushman Bharat Check</h2>
        <p className="page-sub">Check eligibility for free healthcare — ₹5 lakh/year under PM-JAY</p>
      </div>
      <div className="abha-stats glass-card">
        {[["₹5 Lakh","Coverage/year"],["50 Cr+","Beneficiaries"],["25,000+","Hospitals"],["FREE","For BPL families"]].map(([v,l])=>(
          <div key={l} className="abha-stat"><div className="asv">{v}</div><div className="asl">{l}</div></div>
        ))}
      </div>
      <div className="search-card glass-card">
        <div className="form-fields">
          <div className="ff">
            <label className="flbl" htmlFor="ab-name"><Ic.Users /> Full Name (as per Aadhaar)</label>
            <input id="ab-name" className="sinp" type="text" placeholder="Your full name"
              value={f.name} onChange={e=>setF(p=>({...p,name:e.target.value}))} autoComplete="name"/>
          </div>
          <div className="ff">
            <label className="flbl" htmlFor="ab-aadh"><Ic.Shield /> Last 4 digits of Aadhaar</label>
            <input id="ab-aadh" className="sinp aadh" type="text" inputMode="numeric" maxLength={4}
              placeholder="XXXX" value={f.aadhaarLast4}
              onChange={e=>setF(p=>({...p,aadhaarLast4:e.target.value.replace(/\D/g,"").slice(0,4)}))}/>
            <p className="fnote"><Ic.Shield/> Only last 4 digits used. Full Aadhaar never stored.</p>
          </div>
          <div className="ff">
            <label className="flbl" htmlFor="ab-pin"><Ic.MapPin /> Pincode (optional)</label>
            <input id="ab-pin" className="sinp" type="text" inputMode="numeric" maxLength={6}
              placeholder="e.g. 636001" value={f.pincode}
              onChange={e=>setF(p=>({...p,pincode:e.target.value.replace(/\D/g,"").slice(0,6)}))}/>
          </div>
        </div>
        {error && <div className="err-box" role="alert"><Ic.Alert/>{error}</div>}
        <button className="srch-btn green-btn" onClick={check} disabled={loading}>
          {loading ? <><span className="bsp"/> Checking...</> : <><Ic.Check/> {t.checkElig}</>}
        </button>
      </div>
      {result && (
        <div className={`abha-result glass-card ${result.eligible?"abha-yes":"abha-no"}`}>
          <div className="ari">{result.eligible?<Ic.Check/>:<Ic.Info/>}</div>
          <div className="arb">
            <h3 className="art">{result.eligible?"✓ Eligible":"Not Found"}</h3>
            <p className="arm">{result.message}</p>
            {result.eligible && (
              <div className="ard">
                <div className="adr"><strong>Scheme:</strong> {result.scheme}</div>
                <div className="adr"><strong>Coverage:</strong> {result.coverageAmount}</div>
                <div className="adr"><strong>ID:</strong> <code>{result.schemeId}</code></div>
              </div>
            )}
            <div className="arl">
              <a href={`tel:${result.helpline}`} className="alb phone"><Ic.Phone/> Call {result.helpline}</a>
              <a href={result.website} target="_blank" rel="noopener noreferrer" className="alb web"><Ic.Globe/> PMJAY.gov.in</a>
            </div>
            <p className="arn">{result.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
function AdminPage({ onBack }) {
  const [stats, setS]   = useState(null);
  const [tab, setTab]   = useState("overview");
  const [loading, setL] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const {data} = await api.get("/admin/stats"); setS(data); }
      catch { setS(null); }
      finally { setL(false); }
    };
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  if (loading) return <div className="loading-st" role="status"><span className="bsp big-sp"/>Loading dashboard...</div>;
  if (!stats)  return <div className="empty-state glass-card"><Ic.Alert/><p>Dashboard unavailable.</p></div>;

  const mb  = Math.max(...(stats.dailyTrend?.map(d=>d.count)||[1]),1);
  const msy = Math.max(...(stats.topSymptoms?.map(s=>s.count)||[1]),1);
  const mc  = Math.max(...(stats.topConditions?.map(c=>c.count)||[1]),1);

  return (
    <div className="page-wrap">
      <button className="page-back" onClick={onBack}><Ic.Back /> Back</button>
      <div className="page-hero">
        <div className="page-icon" style={{background:"linear-gradient(135deg,#8b5cf6,#ec4899)"}}><Ic.BarChart /></div>
        <h2 className="page-title">Admin Dashboard</h2>
        <p className="page-sub">Live analytics · Auto-refreshes every 5s</p>
      </div>
      <div className="kpi-grid">
        {[
          {l:"Consultations",v:stats.totalConsultations,c:"#6366f1"},
          {l:"Sessions",      v:stats.activeSessions,    c:"#06b6d4"},
          {l:"Urgent Rate",   v:`${stats.urgentRate}%`,  c:"#ef4444"},
          {l:"Languages",     v:"EN+TA+HI",              c:"#10b981"},
        ].map((k,i)=>(
          <div key={i} className="kpi-card glass-card">
            <div className="kpiv" style={{color:k.c}}>{k.v}</div>
            <div className="kpil">{k.l}</div>
          </div>
        ))}
      </div>
      <div className="dash-tabs">
        {[["overview","Overview"],["symptoms","Symptoms"],["conditions","Conditions"]].map(([v,l])=>(
          <button key={v} className={`dtab ${tab===v?"dtab-on":""}`} onClick={()=>setTab(v)}>{l}</button>
        ))}
      </div>
      {tab==="overview" && (
        <>
          <div className="two-col">
            <div className="dash-card glass-card">
              <h3 className="dct"><Ic.Activity/> Severity</h3>
              {[["mild","Mild","#10b981"],["moderate","Moderate","#f59e0b"],["urgent","Urgent","#ef4444"]].map(([k,l,c])=>{
                const tot = Object.values(stats.severityCounts).reduce((a,b)=>a+b,0)||1;
                const pct = Math.round((stats.severityCounts[k]||0)/tot*100);
                return (
                  <div key={k} className="bar-row">
                    <span className="brl">{l}</span>
                    <div className="brt"><div className="brf" style={{width:`${pct}%`,background:c}}/></div>
                    <span className="brv">{stats.severityCounts[k]||0}</span>
                  </div>
                );
              })}
            </div>
            <div className="dash-card glass-card">
              <h3 className="dct"><Ic.Globe/> Languages</h3>
              {[["en","English","#6366f1"],["ta","Tamil","#06b6d4"],["hi","Hindi","#8b5cf6"]].map(([k,l,c])=>{
                const tot = Object.values(stats.languageUsage).reduce((a,b)=>a+b,0)||1;
                const pct = Math.round((stats.languageUsage[k]||0)/tot*100);
                return (
                  <div key={k} className="bar-row">
                    <span className="brl">{l}</span>
                    <div className="brt"><div className="brf" style={{width:`${pct}%`,background:c}}/></div>
                    <span className="brv">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="dash-card glass-card">
            <h3 className="dct"><Ic.BarChart/> Daily Consultations (7 days)</h3>
            <div className="bchart">
              {stats.dailyTrend.map((d,i)=>(
                <div key={i} className="bcol">
                  <div className="bouter"><div className="binner" style={{height:`${(d.count/mb)*100}%`}}>{d.count>0&&<span className="bval">{d.count}</span>}</div></div>
                  <span className="blbl">{d.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {tab==="symptoms" && (
        <div className="dash-card glass-card">
          <h3 className="dct"><Ic.Activity/> Top Symptom Keywords</h3>
          {!stats.topSymptoms.length ? <p className="nodata">No data yet. Start analyzing symptoms.</p> :
            stats.topSymptoms.map((s,i)=>(
              <div key={i} className="hbar-row">
                <span className="hbl">{s.word}</span>
                <div className="hbt"><div className="hbf" style={{width:`${(s.count/msy)*100}%`,background:`hsl(${250-i*18},70%,60%)`}}/></div>
                <span className="hbv">{s.count}</span>
              </div>
            ))
          }
        </div>
      )}
      {tab==="conditions" && (
        <div className="dash-card glass-card">
          <h3 className="dct"><Ic.Star/> Top Conditions</h3>
          {!stats.topConditions.length ? <p className="nodata">No data yet.</p> :
            stats.topConditions.map((c,i)=>(
              <div key={i} className="crank-row">
                <span className="crn">{i+1}</span>
                <div className="cri"><span className="crname">{c.name}</span><div className="crbt"><div className="crbf" style={{width:`${(c.count/mc)*100}%`}}/></div></div>
                <span className="crcount">{c.count}</span>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang]         = useState(()=>localStorage.getItem("arogyaLang")||"en");
  const [page, setPage]         = useState(PAGE.HOME);
  const [largeText, setLargeText] = useState(()=>localStorage.getItem("arogyaLT")==="1");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [mounted, setMounted]   = useState(false);
  const [deferredPrompt, setDP] = useState(null);
  const [installed, setInstalled] = useState(false);

  // Symptom state
  const [symptoms, setSymptoms] = useState("");
  const [pincode, setPincode]   = useState("");
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [trend, setTrend]       = useState(null);
  const [error, setError]       = useState("");
  const [listening, setListening] = useState(false);
  const [fuAnswer, setFuAnswer] = useState("");
  const [fuLoading, setFuL]     = useState(false);
  const [opinions, setOpinions] = useState(null);
  const [opLoading, setOpL]     = useState(false);

  const t = T[lang];

  useEffect(() => setMounted(true), []);
  useEffect(() => { document.documentElement.setAttribute("lang", lang); localStorage.setItem("arogyaLang", lang); }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle("large-text", largeText); localStorage.setItem("arogyaLT", largeText?"1":"0"); }, [largeText]);
  useEffect(() => {
    window.addEventListener("online",  () => { setIsOnline(true); announce("Back online"); });
    window.addEventListener("offline", () => { setIsOnline(false); announce("You are offline"); });
    window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); setDP(e); });
    window.addEventListener("appinstalled", () => setInstalled(true));
  }, []);

  const handleLang = l => { setLang(l); setResult(null); setError(""); announce(`Language: ${l==="ta"?"Tamil":l==="hi"?"Hindi":"English"}`); };

  const startVoice = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setError("Voice not supported. Please type."); return; }
    const rec = new SR();
    rec.lang = {en:"en-IN",ta:"ta-IN",hi:"hi-IN"}[lang];
    rec.onstart  = () => { setListening(true); announce("Listening..."); };
    rec.onend    = () => setListening(false);
    rec.onresult = e => setSymptoms(p=>(p?p+" ":"")+e.results[0][0].transcript);
    rec.onerror  = () => { setListening(false); setError("Voice failed. Please type."); };
    rec.start();
  }, [lang]);

  const analyze = async () => {
    if (!symptoms.trim()) { setError("Please describe your symptoms."); return; }
    setLoading(true); setError(""); setResult(null); setTrend(null); setHospitals([]); setOpinions(null);
    announce(t.loading);
    try {
      const { data } = await api.post("/symptoms/analyze", { symptoms, pincode:pincode||undefined, sessionId:getSessionId() });
      if (data.sessionId) setSessionId(data.sessionId);
      setResult(data); setHospitals(data.hospitals||[]);
      announce(`Analysis complete. Severity: ${data.analysis?.severity?.level}`);
      if (data.sessionId) {
        try { const {data:td} = await api.get(`/sessions/${data.sessionId}/trend`); setTrend(td); } catch {}
      }
    } catch(e) { const msg=e.response?.data?.error||"Something went wrong."; setError(msg); announce(`Error: ${msg}`); }
    finally { setLoading(false); }
  };

  const sendFU = async () => {
    if (!fuAnswer.trim()||!result?.sessionId) return;
    setFuL(true);
    try {
      const {data} = await api.post("/symptoms/followup",{sessionId:result.sessionId,message:fuAnswer});
      setResult(r=>({...r,analysis:data.analysis})); setFuAnswer("");
    } catch(e){ setError(e.response?.data?.error||"Error."); }
    finally { setFuL(false); }
  };

  const getDoctors = async () => {
    if (!result) return;
    setOpL(true); announce(t.gettingOpinions);
    try {
      const {data} = await api.post("/doctor-opinions",{symptoms,analysis:result.analysis,sessionId:result.sessionId});
      setOpinions(data); announce(`Received ${data.opinions?.length} opinions`);
    } catch { setError("Doctor opinions failed."); }
    finally { setOpL(false); }
  };

  const downloadPDF = () => {
    if (!result?.sessionId) return;
    window.open(`/api/export/pdf/${result.sessionId}`, "_blank");
    announce(t.exportPDF);
  };

  const reset = () => { setResult(null);setSymptoms("");setPincode("");setError("");setTrend(null);setHospitals([]);setOpinions(null); };

  const SC = {
    mild:     { cls:"sev-mild",     chip:"chip-mild",     icon:<Ic.Check/> },
    moderate: { cls:"sev-moderate", chip:"chip-moderate", icon:<Ic.Alert/> },
    urgent:   { cls:"sev-urgent",   chip:"chip-urgent",   icon:<Ic.Alert/> },
  };
  const PM = {High:"prob-h",Medium:"prob-m",Low:"prob-l"};
  const PL = {High:t.high,Medium:t.medium,Low:t.low};
  const TC = {"District Hospital":"#ef4444","CHC":"#f59e0b","PHC":"#10b981"};

  return (
    <div className={`app ${mounted?"mounted":""}`}>
      <div className="bg-blobs" aria-hidden="true">
        <div className="blob b1"/><div className="blob b2"/><div className="blob b3"/><div className="blob b4"/>
        <div className="grid-ov"/>
      </div>

      {!isOnline && <div role="alert" className="offline-bar"><Ic.WifiOff/>{t.offline}</div>}

      <header className="header">
        <div className="hdr-inner">
          <button className="logo-btn" onClick={()=>setPage(PAGE.HOME)} aria-label="ArogyaAI home">
            <div className="logo-ico"><Ic.Heart/></div>
            <div><div className="app-nm">{t.appName}</div><div className="app-tg">{t.tagline}</div></div>
          </button>
          <div className="hdr-ctrls">
            <div className="nav-btns">
              <button className={`nbtn ${page===PAGE.HOSPITALS?"nbtn-on":""}`} onClick={()=>setPage(PAGE.HOSPITALS)} title={t.findHospital} aria-label={t.findHospital}><Ic.Hospital/></button>
              <button className={`nbtn ${page===PAGE.AYUSHMAN?"nbtn-on":""}`}  onClick={()=>setPage(PAGE.AYUSHMAN)}  title={t.ayushmanCheck} aria-label={t.ayushmanCheck}><Ic.Shield/></button>
              <button className={`nbtn ${page===PAGE.ADMIN?"nbtn-on":""}`}     onClick={()=>setPage(PAGE.ADMIN)}     title={t.adminDash} aria-label={t.adminDash}><Ic.BarChart/></button>
            </div>
            <button className={`nbtn ${largeText?"nbtn-on":""}`} onClick={()=>setLargeText(p=>!p)} title={largeText?t.normalText:t.largeText} aria-label={largeText?t.normalText:t.largeText} aria-pressed={largeText}><Ic.TextSize/></button>
            {deferredPrompt && !installed && <button className="nbtn" onClick={async()=>{deferredPrompt.prompt();const{outcome}=await deferredPrompt.userChoice;if(outcome==="accepted")setInstalled(true);setDP(null);}} title="Install App" aria-label="Install App">⬇</button>}
            <div className="lang-btns" role="group" aria-label="Language">
              {[["en","EN"],["ta","த"],["hi","हि"]].map(([c,l])=>(
                <button key={c} className={`lbtn ${lang===c?"lbtn-on":""}`} onClick={()=>handleLang(c)} aria-label={`Switch to ${c==="ta"?"Tamil":c==="hi"?"Hindi":"English"}`} aria-pressed={lang===c}>
                  <Ic.Globe/>{l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="main" role="main">
        {page===PAGE.HOSPITALS && <HospitalsPage t={t} onBack={()=>setPage(PAGE.HOME)}/>}
        {page===PAGE.AYUSHMAN  && <AyushmanPage  t={t} onBack={()=>setPage(PAGE.HOME)}/>}
        {page===PAGE.ADMIN     && <AdminPage          onBack={()=>setPage(PAGE.HOME)}/>}

        {page===PAGE.HOME && (
          <>
            {!result ? (
              <div className="home-wrap">
                <div className="home-hero">
                  <div className="hero-badge" aria-hidden="true"><Ic.Sparkles/> AI-Powered Medical Triage</div>
                  <h1 className="hero-h">How are you <span className="grad-txt">feeling today?</span></h1>
                  <p className="hero-sub">{t.disclaimer}</p>
                </div>
                <div className="quick-row" role="navigation" aria-label="Quick links">
                  <button className="qbtn" onClick={()=>setPage(PAGE.HOSPITALS)} aria-label={t.findHospital}><Ic.Hospital/><span>{t.findHospital}</span></button>
                  <button className="qbtn" onClick={()=>setPage(PAGE.AYUSHMAN)}  aria-label={t.ayushmanCheck}><Ic.Shield/><span>{t.ayushmanCheck}</span></button>
                  <button className="qbtn" onClick={()=>setPage(PAGE.ADMIN)}     aria-label={t.adminDash}><Ic.BarChart/><span>{t.adminDash}</span></button>
                </div>
                <div className="input-card glass-card">
                  <div className="ta-wrap">
                    <label className="sr-only" htmlFor="symp-inp">Describe your symptoms</label>
                    <textarea id="symp-inp" className="symp-ta" rows={5} maxLength={2000}
                      value={symptoms} onChange={e=>setSymptoms(e.target.value)}
                      placeholder={t.sympPh} aria-label="Describe your symptoms"/>
                    <button className={`mic-fab ${listening?"mic-on":""}`} onClick={startVoice} disabled={listening} aria-label={listening?"Stop recording":t.voiceHint} title={t.voiceHint}>
                      <Ic.Mic/>{listening&&<span className="mic-ring" aria-hidden="true"/>}
                    </button>
                  </div>
                  {listening && <div role="status" className="listen-row" aria-live="polite"><span className="pdot" aria-hidden="true"/>Listening...</div>}
                  <div className="pin-row">
                    <span className="pin-ico" aria-hidden="true"><Ic.MapPin/></span>
                    <label className="sr-only" htmlFor="pin-inp">Pincode</label>
                    <input id="pin-inp" className="pin-inp" type="text" inputMode="numeric" maxLength={6}
                      value={pincode} onChange={e=>setPincode(e.target.value.replace(/\D/g,"").slice(0,6))}
                      placeholder={t.pinPh} aria-label="Enter pincode for hospital finder"/>
                  </div>
                  {error && <div role="alert" className="err-box"><Ic.Alert/>{error}</div>}
                  <button className="analyze-btn" onClick={analyze} disabled={loading||!symptoms.trim()} aria-busy={loading}>
                    {loading ? <><span className="bsp" aria-hidden="true"/>{t.loading}</> : <><Ic.Sparkles/>{t.analyzeBtn}</>}
                    <div className="btn-shine" aria-hidden="true"/>
                  </button>
                </div>
              </div>
            ) : (
              <div className="result-view" role="region" aria-label="Analysis results">

                {/* Severity */}
                {(()=>{const l=result.analysis?.severity?.level||"mild";const c=SC[l]||SC.mild;return(
                  <div className={`sev-hero glass-card ${c.cls}`} role="region" aria-label={`Severity: ${l}`}>
                    <div className="sev-ico" aria-hidden="true">{c.icon}</div>
                    <div className="sev-body">
                      <span className={`sev-chip ${c.chip}`}>{result.analysis.severity?.labelLocal||l}</span>
                      <p className="sev-rec">{result.analysis.severity?.recommendationLocal}</p>
                    </div>
                  </div>
                );})()}

                {/* Trend */}
                {trend&&trend.trend!=="stable"&&(
                  <div role="status" className={`trend-card glass-card ${trend.trend==="worsening"?"tr-warn":"tr-good"}`}>
                    <div className="tr-ico" aria-hidden="true">{trend.trend==="worsening"?<Ic.TrendUp/>:<Ic.TrendDn/>}</div>
                    <div><div className="tr-lbl">{trend.trend==="worsening"?t.worsening:t.improving}</div><div className="tr-msg">{trend.message}</div></div>
                  </div>
                )}

                {/* Follow-up */}
                {result.analysis?.needsFollowUp&&result.analysis?.followUpQuestion&&(
                  <div className="fu-card glass-card" role="region" aria-label={t.followUpQ}>
                    <div className="fu-hdr"><div className="fu-ico" aria-hidden="true"><Ic.Info/></div><div><p className="fu-lbl">{t.followUpQ}</p><p className="fu-q">{result.analysis.followUpQuestion}</p></div></div>
                    <div className="fu-row">
                      <label className="sr-only" htmlFor="fu-inp">Your answer</label>
                      <input id="fu-inp" className="fu-inp" value={fuAnswer} onChange={e=>setFuAnswer(e.target.value)} placeholder={t.followUpPh} onKeyDown={e=>e.key==="Enter"&&sendFU()}/>
                      <button className="fu-send" onClick={sendFU} disabled={fuLoading||!fuAnswer.trim()} aria-label={t.send}>{fuLoading?<span className="bsp"/>:<Ic.Send/>}</button>
                    </div>
                  </div>
                )}

                {/* Conditions */}
                {result.analysis?.conditions?.length>0&&(
                  <section aria-label={t.condTitle} className="res-block">
                    <div className="blk-hdr"><div className="blk-ico" aria-hidden="true"><Ic.Activity/></div><h2>{t.condTitle}</h2></div>
                    {result.analysis.conditions.map((c,i)=>(
                      <article key={i} className="cond-card glass-card" style={{animationDelay:`${i*0.09}s`}}>
                        <div className="cond-row"><div><p className="cond-nm">{c.nameLocal||c.name}</p>{c.nameLocal&&c.nameLocal!==c.name&&<p className="cond-en">{c.name}</p>}</div>
                        <span className={`prob-chip ${PM[c.probability]||"prob-l"}`}>{PL[c.probability]||c.probability}</span></div>
                        {c.description&&<p className="cond-desc">{c.description}</p>}
                      </article>
                    ))}
                  </section>
                )}

                {/* Hospitals */}
                {hospitals.length>0&&(
                  <section aria-label={t.clinicTitle} className="res-block">
                    <div className="blk-hdr"><div className="blk-ico" aria-hidden="true"><Ic.Hospital/></div><h2>{t.clinicTitle}</h2></div>
                    {hospitals.slice(0,2).map((h,i)=>(
                      <article key={i} className="mini-hosp glass-card">
                        <div className="mh-top">
                          <span className="mtype" style={{color:TC[h.type]||"#a5b4fc"}}>{h.type}</span>
                          {h.emergency&&<span className="htag emg-tag">24/7</span>}
                          {h.ayushman&&<span className="htag ab-tag"><Ic.Shield/> Ayushman</span>}
                        </div>
                        <p className="mname">{h.name}</p>
                        <p className="maddr">{h.address}</p>
                        <div className="macts">
                          {h.phone&&<a href={`tel:${h.phone}`} className="hbtn call-btn" aria-label={`Call ${h.name}`}><Ic.Phone/>{h.phone}</a>}
                          {h.lat&&<a href={`https://maps.google.com/?q=${h.lat},${h.lng}`} target="_blank" rel="noopener noreferrer" className="hbtn map-btn" aria-label={`Open ${h.name} in Maps`}><Ic.MapPin/>Maps</a>}
                        </div>
                      </article>
                    ))}
                    {hospitals.length>2&&<button className="see-all-btn" onClick={()=>setPage(PAGE.HOSPITALS)}>See all {hospitals.length} hospitals →</button>}
                  </section>
                )}

                {/* Doctor opinions */}
                <section aria-label={t.doctorOpinions} className="res-block">
                  <div className="blk-hdr"><div className="blk-ico" aria-hidden="true"><Ic.Users/></div><h2>{t.doctorOpinions}</h2></div>
                  {!opinions ? (
                    <button className="doc-btn" onClick={getDoctors} disabled={opLoading} aria-busy={opLoading}>
                      {opLoading?<><span className="bsp" aria-hidden="true"/>{t.gettingOpinions}</>:<><Ic.Users/>{t.doctorOpinions}</>}
                    </button>
                  ):(
                    <>
                      <div className={`consensus-card glass-card sev-${opinions.consensus}`}>
                        <span className={`sev-chip chip-${opinions.consensus}`}>{t.consensus}: {opinions.consensus?.toUpperCase()}</span>
                      </div>
                      {opinions.opinions.map((op,i)=>(
                        <article key={i} className="doc-card glass-card" style={{animationDelay:`${i*0.1}s`}}>
                          <div className="doc-hdr">
                            <div className="doc-av" aria-hidden="true">{op.name?.charAt(0)||"D"}</div>
                            <div><p className="doc-nm">{op.name}</p><p className="doc-rl">{op.role}</p></div>
                            <span className={`prob-chip prob-${op.severity==="urgent"?"h":op.severity==="moderate"?"m":"l"}`}>{op.severity}</span>
                          </div>
                          <p className="doc-op">{op.opinion}</p>
                          <p className="doc-rc">{op.recommendation}</p>
                          {op.additionalTests&&<p className="doc-ts">Tests: {op.additionalTests}</p>}
                        </article>
                      ))}
                    </>
                  )}
                </section>

                {/* Emergency */}
                <div className="emerg-strip glass-card" role="complementary" aria-label="Emergency contacts">
                  <a href="tel:112" className="eitem red" aria-label="Call 112 National Emergency"><Ic.Phone/><div><strong>112</strong><span>Emergency</span></div></a>
                  <a href="tel:108" className="eitem amber" aria-label="Call 108 Free Ambulance"><Ic.Phone/><div><strong>108</strong><span>Ambulance</span></div></a>
                  <a href="tel:104" className="eitem blue" aria-label="Call 104 Health Helpline"><Ic.Phone/><div><strong>104</strong><span>Health Line</span></div></a>
                </div>

                {/* PDF download */}
                <button className="pdf-btn" onClick={downloadPDF} aria-label={t.exportPDF}><Ic.Download/>{t.exportPDF}</button>

                <div className="disc-card glass-card" role="note"><Ic.Shield/><p>{result.analysis?.disclaimer||t.disclaimer}</p></div>
                <button className="reset-btn glass-card" onClick={reset} aria-label={t.newConsult}><Ic.Back/>{t.newConsult}</button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer" role="contentinfo">
        <Ic.Shield/> ArogyaAI v4 · Free · Not a medical device ·
        <span style={{color:isOnline?"#10b981":"#ef4444",marginLeft:"4px"}}>
          {isOnline?"Online":<><Ic.WifiOff/> Offline</>}
        </span>
      </footer>
    </div>
  );
}
