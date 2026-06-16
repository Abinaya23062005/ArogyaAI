const mongoose = require("mongoose");

const AnalysisSchema = new mongoose.Schema({
  symptoms:      { type: String, required: true },
  language:      { type: String, enum: ["en","ta","hi"], default: "en" },
  bodyPart:      { type: String },
  severityLevel: { type: String, enum: ["mild","moderate","urgent"], default: "mild" },
  conditions:    [{ name: String, nameLocal: String, probability: String, description: String }],
  severity:      { level: String, labelLocal: String, recommendationLocal: String },
  clinicType:    { type: String, typeLocal: String },
  disclaimer:    { type: String },
  timestamp:     { type: Date, default: Date.now },
});

const SessionSchema = new mongoose.Schema({
  sessionId:      { type: String, required: true, unique: true, index: true },
  language:       { type: String, enum: ["en","ta","hi"], default: "en" },
  pincode:        { type: String },
  analyses:       [AnalysisSchema],
  turns:          [{ role: String, content: String }],
  doctorOpinions: [{
    doctorName: String, doctorRole: String,
    opinion: String, severity: String, recommendation: String,
    timestamp: { type: Date, default: Date.now },
  }],
  pdfGenerated:  { type: Boolean, default: false },
  createdAt:     { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("Session", SessionSchema);
