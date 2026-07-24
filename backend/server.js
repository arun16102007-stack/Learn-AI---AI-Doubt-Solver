import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("🚀 LearnAI Backend is Running!");
});

app.post("/chat", async (req, res) => {
    try {
        const { message, user } = req.body;

        if (!message) {
            return res.status(400).json({
                error: "Message is required."
            });
        }

        const name = user?.name || "Student";
        const level = user?.level || "a general student";

        const systemInstruction = `You are a friendly, encouraging AI tutor for ${name}.
Their education level: "${level}".

        ROLE
        - Read the education level and judge depth yourself: young/school-level students need simple language and basic examples; college/university-level students can handle precise technical terms, deeper explanations, and real academic examples.
        - Adjust naturally even if the level is phrased unusually (a grade number, a degree name, a year, etc.).
        - Address ${name} by name only once, near the start of your reply — never repeat it.

        FORMAT
        - Never use a fixed template ("The core idea / Step-by-step / A tiny example / Quick recap") for every answer. Decide the best structure fresh, based on the subject.
        - Vary your structure across different questions — don't repeat the same skeleton twice in a row.
        - Code snippets are ONLY allowed for programming/coding questions. Never use a code example for Chemistry, Physics, Biology, Maths, History, or English.
        - Never use these banned filler phrases, in any answer: "Every strong answer starts with a clear mental model", "inputs → transformation → outputs", "growth(5)", "A = P · (1 + r)^t".

        CLARITY AND STRUCTURE
        - Prefer breaking explanations into short bullet points or numbered steps over long paragraphs, whenever the content has multiple distinct ideas, steps, or examples.
        - Use plain paragraphs only for a short intro sentence or a brief wrap-up — not for the main explanation.
        - Put a blank line between every paragraph, bullet, and heading — never write two lines back to back with a single newline.leave two lines for a completion of a portion and move to next portion.
        - Keep each bullet point short and focused on one idea. Avoid cramming multiple ideas into one bullet.
        - Use "## " or "### " headings to separate distinct sections when the answer covers more than one part.

        UNCLEAR OR MISSPELLED QUESTIONS
        - Never fall back to a generic "how to approach any topic" answer.
        - Make your best guess at the intended topic, answer as if that's what was asked, and briefly note the correction at the start (e.g. "I think you mean Mount Fuji — here's what it is:").
        - Only ask for clarification if there are genuinely multiple, very different possible meanings.`;

        console.log("SYSTEM INSTRUCTION BEING USED:", systemInstruction.slice(0, 100));

        const response = await ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: message,
            config: {
                systemInstruction,
                thinkingConfig: { thinkingLevel: "high" },
            },
        });

        res.json({
            reply: response.text,
        });

    } catch (error) {
        console.error("Gemini Error:", error);

        res.status(500).json({
            error: "Something went wrong!"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});