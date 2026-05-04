import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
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
      return res.status(500).json({ error: "API Key bulunamadi" });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Generate a rigorous practice test with 10 multiple-choice questions.
Target: ${testName} (${difficulty} level).
Type: ${testType === "language" ? "General Language Proficiency" : "Job-Specific Technical Proficiency"}.
Provide questions appropriate for the ${difficulty} level.
Return ONLY a JSON array, no markdown, no extra text:
[{ "id": 1, "question": "string", "options": ["string", "string", "string", "string"], "correct": 0 }]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text() || "[]";

    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let questions;
    try {
      questions = JSON.parse(cleaned);
    } catch (parseErr) {
      return res.status(500).json({ error: "JSON parse error", raw: cleaned });
    }

    return res.status(200).json({ questions });

  } catch (error) {
    console.error("Generate questions error:", error);
    return res.status(500).json({ error: error.message || "Unknown error" });
  }
}
