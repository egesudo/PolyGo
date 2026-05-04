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
    const { selectedWords, language, difficulty } = req.body;

    if (!selectedWords || !language || !difficulty) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const apiKey = process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API Key bulunamadi" });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Generate a reading content in ${language} at ${difficulty} level.
The content MUST include these vocabulary words: ${selectedWords.join(", ")}.
Return ONLY a JSON object, no markdown, no extra text:
{ "title": "string", "story": "string (150-200 words)", "translations": [{ "word": "string", "meaning": "string" }] }`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text() || "{}";

    const cleaned = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let reading;
    try {
      reading = JSON.parse(cleaned);
    } catch (parseErr) {
      return res.status(500).json({ error: "JSON parse error", raw: cleaned });
    }

    return res.status(200).json({ reading });

  } catch (error) {
    console.error("Generate reading error:", error);
    return res.status(500).json({ error: error.message || "Unknown error" });
  }
}
