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
    const { selectedWords, language, difficulty } = req.body;

    if (!selectedWords || !language || !difficulty) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API Key bulunamadı" });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Generate a reading content in ${language} at ${difficulty} level.
The content MUST include these vocabulary words: ${selectedWords.join(", ")}.
Format the output as a JSON object with:
- title: A catchy title
- story: The main reading text (around 150-200 words)
- translations: A small list of the target words with their meanings in English.

Return ONLY valid JSON, no markdown, no extra text.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
    });

    const text = response.text || "{}";

    // JSON temizleme
    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let reading;
    try {
      reading = JSON.parse(cleaned);
    } catch {
      return res.status(500).json({ error: "JSON parse hatası", raw: cleaned });
    }

    return res.status(200).json({ reading });
  } catch (error) {
    console.error("Generate reading error:", error);
    return res.status(500).json({ error: error.message });
  }
}
