import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { testName, testType, difficulty } = req.body;

    if (!testName || !testType || !difficulty) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API Key bulunamadı" });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Generate a rigorous practice test with 10 multiple-choice questions.
Target: ${testName} (${difficulty} level).
Type: ${testType === "language" ? "General Language Proficiency" : "Job-Specific Technical Proficiency"}.

Provide questions that are logical, challenging, and appropriate for the ${difficulty} level.
Return ONLY a JSON array of objects with this structure:
[{ "id": number, "question": "string", "options": ["string", "string", "string", "string"], "correct": number (0-3 index) }]`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    const text = response.text || "[]";

    // JSON temizleme
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let questions;
    try {
      questions = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: "JSON parse hatası", raw: cleaned });
    }

    return res.status(200).json({ questions });
  } catch (error) {
    console.error("Generate questions error:", error);
    return res.status(500).json({ error: error.message });
  }
}
