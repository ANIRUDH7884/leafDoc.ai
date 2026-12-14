import axios from "axios";
import FormData from "form-data";
import { GoogleGenAI, Type } from "@google/genai";
import Scan from "./model.js";

const treatmentSchema = {
  type: Type.OBJECT,
  properties: {
    status: {
      type: Type.STRING,
      description:
        "Short health verdict, e.g., Healthy, Mild Infection, or Critical",
    },
    summary: {
      type: Type.STRING,
      description:
        "1-2 sentence plain-English explanation of the detected condition",
    },
    organic_treatment: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 practical organic or home-garden remedies",
    },
    prevention_tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "2-3 watering, sunlight, or soil habits to prevent recurrence",
    },
  },
  required: ["status", "summary", "organic_treatment", "prevention_tips"],
};

// POST /api/plants/diagnose
export const diagnosePlant = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Leaf image is required" });
    }

    // 1. Forward leaf image to FastAPI CNN service
    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const mlUrl = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";
    const mlRes = await axios.post(`${mlUrl}/predict`, form, {
      headers: form.getHeaders(),
    });

    const { disease, confidence } = mlRes.data;

    // 2. Generate structured treatment plan with Gemini
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `A plant leaf CNN classifier detected "${disease}" with ${confidence}% confidence. 
                    Provide a clear diagnosis summary, practical organic treatments, and prevention tips. 
                    If the leaf is Healthy, focus on routine maintenance and nutrition.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: treatmentSchema,
      },
    });

    const advice = JSON.parse(response.text);

    // 3. Save scan to MongoDB
    const savedScan = await Scan.create({
      disease,
      confidence: Number(confidence),
      advice,
    });

    res.status(201).json({
      success: true,
      data: savedScan,
    });
  } catch (error) {
    console.error("Diagnosis Controller Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to diagnose leaf" });
  }
};

// GET /api/plants/history
export const getScanHistory = async (req, res) => {
  try {
    const scans = await Scan.find().sort({ createdAt: -1 }).limit(10);
    res.status(200).json({ success: true, count: scans.length, data: scans });
  } catch (error) {
    console.error("History Controller Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch scan history" });
  }
};
