import axios from "axios";
import FormData from "form-data";
import { GoogleGenAI, Type } from "@google/genai";
import Scan from "./model.js";

const treatmentSchema = {
  type: Type.OBJECT,
  properties: {
    isLeaf: {
      type: Type.BOOLEAN,
      description:
        "True ONLY if the image clearly shows a real plant leaf or foliage. False for people, animals, objects, text, screenshots, vehicles, food, or unrelated scenery.",
    },
    status: {
      type: Type.STRING,
      description:
        "Short health verdict: Healthy, Mild Infection, Critical, or Invalid Image",
    },
    summary: {
      type: Type.STRING,
      description:
        "1-2 sentence plain-English explanation of the detected condition, or why the image is invalid if isLeaf is false",
    },
    organic_treatment: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 practical organic or home-garden remedies (empty array if isLeaf is false)",
    },
    prevention_tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "2-3 watering, sunlight, or soil habits to prevent recurrence (empty array if isLeaf is false)",
    },
  },
  required: ["isLeaf", "status", "summary", "organic_treatment", "prevention_tips"],
};

// POST /api/plants/diagnose
export const diagnosePlant = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Leaf image is required" });
    }

    // 1. Forward image to FastAPI CNN service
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
    const numericConfidence = Number(confidence);

    // 2. Confidence threshold check
    if (numericConfidence < 70) {
      return res.status(400).json({
        success: false,
        lowConfidence: true,
        confidence: numericConfidence,
        message:
          "Low prediction confidence. Please upload a clearer, well-lit, close-up photo of a single leaf.",
      });
    }

    // 3. Visual validation + structured treatment plan with Gemini
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `A plant leaf CNN classifier predicted "${disease}" with ${numericConfidence}% confidence.
Inspect the attached image carefully in this exact order:
1. Subject check: Does this image actually show a real plant leaf or plant foliage? If it shows a person, animal, random object, screenshot, wall, vehicle, or anything other than a plant leaf, set isLeaf to false, status to "Invalid Image", explain in summary that no plant leaf was detected, and leave organic_treatment and prevention_tips empty.
2. Health check (only if isLeaf is true): If the leaf looks clean, green, and shows no visible spots, lesions, yellowing, or disease symptoms, override the classifier: set status to "Healthy", explain in the summary that the leaf appears healthy with no visible signs of ${disease}, and provide routine care/nutrition tips. Otherwise, provide a clear diagnosis summary, practical organic treatments, and prevention tips.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        prompt,
        {
          inlineData: {
            data: req.file.buffer.toString("base64"),
            mimeType: req.file.mimetype,
          },
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: treatmentSchema,
      },
    });

    const advice = JSON.parse(response.text);

    // 4. Reject non-leaf images before saving to MongoDB
    if (!advice.isLeaf) {
      return res.status(400).json({
        success: false,
        notALeaf: true,
        message:
          "No plant leaf detected in this image. Please upload a clear photo of a plant leaf.",
      });
    }

    // Normalize disease label if Gemini visually confirmed the leaf is healthy
    const finalDisease =
      advice.status.toLowerCase() === "healthy" ? "Healthy" : disease;

    // 5. Save valid scan to MongoDB
    const savedScan = await Scan.create({
      disease: finalDisease,
      confidence: numericConfidence,
      advice: {
        status: advice.status,
        summary: advice.summary,
        organic_treatment: advice.organic_treatment,
        prevention_tips: advice.prevention_tips,
      },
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