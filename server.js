import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Quran backend is running");
});

app.post("/ask", async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({ error: "Question is required" });
        }

        const prompt = `
You are a respectful Quran AI assistant inside a Quran mobile app.

Rules:
- Answer in simple English
- Be calm and beginner-friendly
- Mention Quran references when helpful
- Do not make up verses
- If there are different scholarly opinions, say that clearly

User question:
${question}
    `.trim();

        const response = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            },
            body: JSON.stringify({
                model: "gpt-4.1-mini",
                input: prompt,
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            console.log("OpenAI error:", data);
            return res.status(500).json({
                error: data?.error?.message || "OpenAI request failed",
            });
        }

        const answer =
            data?.output_text ||
            data?.output?.[0]?.content?.[0]?.text ||
            "No response received.";

        res.json({ answer });
    } catch (error) {
        console.log("Server error:", error);
        res.status(500).json({ error: "Server error" });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});