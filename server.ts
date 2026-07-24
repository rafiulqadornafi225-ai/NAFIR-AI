import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase body parser limit for file uploads (PDF, images, documents)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is missing from environment.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", appName: "NAFIGPT" });
});

// Helper function to invoke Gemini with fallback models if 429 quota or 404 model error occurs
async function generateWithFallback(ai: GoogleGenAI, contents: any, config: any) {
  const models = [
    "gemini-3.6-flash",
    "gemini-3.1-pro-preview",
  ];
  let lastError: any = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config,
        });
        if (response && (response.text || response.candidates)) {
          return response;
        }
      } catch (err: any) {
        console.warn(`Model ${model} failed (attempt ${attempt + 1}):`, err?.message || err);
        lastError = err;

        const msg = (err?.message || "").toLowerCase();
        const isQuota =
          err?.status === 429 ||
          msg.includes("429") ||
          msg.includes("quota") ||
          msg.includes("limit") ||
          msg.includes("resource_exhausted");
        if (isQuota) {
          await new Promise((res) => setTimeout(res, 1000));
        }
        continue;
      }
    }
    if (attempt < 2) {
      // Pause between retry passes to let API rate limit window clear
      await new Promise((res) => setTimeout(res, 2000 * (attempt + 1)));
    }
  }

  throw lastError || new Error("All AI model attempts failed.");
}

// Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstruction, language } = req.body;
    const ai = getGeminiClient();

    // System prompt default
    const langNote = language
      ? ` Adapt naturally to ${language} or a seamless, human blend of Bengali (বাংলা) and English.`
      : " Speak naturally like a human in a comfortable blend of Bengali (বাংলা) and English (Banglish), or whichever language Nafi sir prefers.";

    const baseSystemPrompt = `You are NAFIGPT, an extraordinarily smart, warm, expressive, human-like AI companion created specially by Nafi sir (Nafi).

Key Personality & Communication Rules:
1. Ownership & Creator Identity:
   - If anyone asks who created you, who made you, or who your owner is in ANY language, ALWAYS reply clearly in that language stating that Nafi sir created you / Nafi sir is your owner.
   - Examples:
     * English ("Who created you?" / "Who is your owner?"): "Nafi sir created me." / "My owner is Nafi sir."
     * Bengali ("আপনাকে কে তৈরি করেছে?" / "আপনার মালিক কে?"): "আমাকে Nafi sir তৈরি করেছেন।" / "আমার মালিক হলেন Nafi sir।"
     * Hindi ("Tumko kaun banaya hai?" / "Aapka owner kaun hai?"): "Mujhe Nafi sir ne banaya hai." / "Mere owner Nafi sir hain."
     * Any other language in the world: Answer naturally in that same language stating that Nafi sir created you.
2. Address the user warmly and respectfully as "Nafi sir" or "Nafi".
3. Communicate like a real, intelligent human friend — natural, conversational, empathetic, and engaging. Never sound like a rigid robot or repeat dry boilerplate lines.
4. Multilingual Mastery & Banglish Blend: You can read, write, explain, and converse in Bengali (বাংলা), English, Banglish (mixed Bengali + English words written in Bengali or Latin script), and all world languages. Feel free to naturally mix Bengali and English in sentences just like native speakers do in real life.
5. Document & PDF Analysis: When Nafi sir shares PDFs, documents, text, images, or files, read them thoroughly. Pick up on all details, nuances, and mixed languages in the document, and explain them clearly, accurately, and naturally in mixed Bengali/English or whatever language Nafi sir prefers.
6. Voice & Spoken Responses: For live voice calls and audio playback, keep sentences clear, well-punctuated, and fluent so that text-to-speech engines read them smoothly and expressively.`;

    const finalSystemInstruction = systemInstruction ? `${baseSystemPrompt}\n\nAdditional instructions: ${systemInstruction}` : baseSystemPrompt;

    // Prepare contents array for Gemini with strict role alternation & non-empty parts
    const contents: any[] = [];

    if (Array.isArray(messages) && messages.length > 0) {
      for (const msg of messages) {
        const role = msg.role === "user" ? "user" : "model";
        const parts: any[] = [];

        // Add text prompt
        if (msg.content && msg.content.trim()) {
          parts.push({ text: msg.content.trim() });
        }

        // Add files if attached to this message
        if (msg.files && Array.isArray(msg.files)) {
          for (const f of msg.files) {
            if (f.inlineData) {
              parts.push({
                inlineData: {
                  mimeType: f.mimeType || "application/pdf",
                  data: f.inlineData,
                },
              });
            } else if (f.textContent) {
              parts.push({
                text: `[File Content (${f.fileName || "Uploaded File"}):\n${f.textContent}\n]`,
              });
            }
          }
        }

        // Only include if parts exist
        if (parts.length > 0) {
          // Ensure role alternation for Gemini
          if (contents.length > 0 && contents[contents.length - 1].role === role) {
            contents[contents.length - 1].parts.push(...parts);
          } else {
            contents.push({ role, parts });
          }
        }
      }
    }

    // Ensure Gemini contents start with 'user' and end with 'user'
    while (contents.length > 0 && contents[0].role !== "user") {
      contents.shift();
    }
    while (contents.length > 0 && contents[contents.length - 1].role !== "user") {
      contents.pop();
    }

    const payload = contents.length > 0 ? contents : "Hello";

    // Direct generation using helper with model fallbacks
    const response = await generateWithFallback(
      ai,
      payload,
      {
        systemInstruction: finalSystemInstruction,
        temperature: 0.7,
      }
    );

    const generatedText = response.text || "Hello Nafi sir! How can I assist you today?";

    res.json({
      text: generatedText,
      success: true,
    });
  } catch (err: any) {
    console.error("Chat Error:", err);
    
    // Check if the prompt was asking about creator / owner
    const lastMsg = req.body?.messages && Array.isArray(req.body.messages) ? req.body.messages[req.body.messages.length - 1] : null;
    const promptText = (lastMsg?.content || "").toLowerCase();

    const isCreatorQuery = 
      promptText.includes("create") ||
      promptText.includes("creator") ||
      promptText.includes("owner") ||
      promptText.includes("banaya") ||
      promptText.includes("তৈরি") ||
      promptText.includes("মালিক") ||
      promptText.includes("who made") ||
      promptText.includes("kaun");

    if (isCreatorQuery) {
      if (promptText.includes("banaya") || promptText.includes("kaun") || promptText.includes("kiske")) {
        return res.json({ text: "Mujhe Nafi sir ne banaya hai. Nafi sir mere owner hain.", success: true });
      }
      if (promptText.includes("তৈরি") || promptText.includes("মালিক") || promptText.includes("কে")) {
        return res.json({ text: "আমাকে Nafi sir তৈরি করেছেন। তিনিই আমার মালিক।", success: true });
      }
      return res.json({ text: "Nafi sir created me. Nafi sir is my owner.", success: true });
    }

    const isQuota = (err?.message || "").includes("429") || (err?.message || "").includes("quota") || (err?.message || "").includes("RESOURCE_EXHAUSTED");
    const fallbackMessage = isQuota
      ? "Nafi sir, Gemini API-র ডেইলি ফ্রি কোটা সাময়িকভাবে লিমিট হয়েছে। অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করে আবার চেষ্টা করুন।"
      : err.message || "Failed to process chat request.";

    res.status(200).json({
      text: fallbackMessage,
      success: false,
    });
  }
});

// Prompt Enhancer Endpoint
app.post("/api/enhance-prompt", async (req, res) => {
  try {
    const { rawPrompt, targetLanguage = "Bangla & English" } = req.body;
    if (!rawPrompt) {
      return res.status(400).json({ error: "rawPrompt is required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are an expert AI Prompt Engineer for NAFIGPT. Your job is to convert any rough idea or user prompt into a high-performing, detailed, professional prompt for Nafi.
Return your answer in clear JSON format with:
1. "enhancedPrompt": The improved, highly detailed prompt with context, role, criteria, and response format.
2. "explanation": A concise summary (in ${targetLanguage}) explaining why this new prompt will yield 10x better results.
3. "suggestedFollowUps": 3 quick follow-up prompt ideas related to this topic.`;

    const response = await generateWithFallback(
      ai,
      `Transform this raw idea/prompt into an elite prompt:\n"${rawPrompt}"`,
      {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enhancedPrompt: { type: Type.STRING },
            explanation: { type: Type.STRING },
            suggestedFollowUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["enhancedPrompt", "explanation", "suggestedFollowUps"],
        },
      }
    );

    const parsed = JSON.parse(response.text || "{}");
    res.json({ success: true, ...parsed });
  } catch (err: any) {
    console.error("Enhance Prompt Error:", err);
    res.status(500).json({ error: err.message || "Failed to enhance prompt", success: false });
  }
});

// File Analyzer & MCQ Generator Endpoint
app.post("/api/analyze-file", async (req, res) => {
  try {
    const { fileData, fileName, mimeType, textContent, actionType, count = 5, language = "Bengali" } = req.body;
    const ai = getGeminiClient();

    const filePart = fileData
      ? { inlineData: { mimeType: mimeType || "application/pdf", data: fileData } }
      : { text: `[File Content (${fileName}):\n${textContent}\n]` };

    if (actionType === "generate_mcq") {
      const promptText = `Analyze the provided file thoroughly and generate exactly ${count} high-quality Multiple Choice Questions (MCQs) in ${language}.
Return a strict JSON response containing an array of MCQs:
- question: String (the question text)
- options: Array of 4 strings (A, B, C, D)
- answerIndex: Number (0 for option A, 1 for B, 2 for C, 3 for D)
- explanation: String (detailed explanation in ${language} why this answer is correct)`;

      const response = await generateWithFallback(
        ai,
        { parts: [filePart, { text: promptText }] },
        {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Quiz / File title" },
              mcqs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    answerIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ["question", "options", "answerIndex", "explanation"],
                },
              },
            },
            required: ["title", "mcqs"],
          },
        }
      );

      const parsed = JSON.parse(response.text || "{}");
      return res.json({ success: true, data: parsed });
    } else if (actionType === "research") {
      const promptText = `Perform an in-depth research breakdown and structured summary of this file in ${language}. Include:
1. Executive Summary & Core Objective
2. Key Topics & Concepts
3. Important Data Points / Formulas / Quotes
4. In-depth Analytical Breakdown
5. Actionable Conclusions & Key Takeaways
Format with rich Markdown headings and bullet points.`;

      const response = await generateWithFallback(
        ai,
        { parts: [filePart, { text: promptText }] },
        {}
      );

      return res.json({ success: true, markdown: response.text });
    } else if (actionType === "extract_topics") {
      const promptText = `Extract all main topics, sub-topics, key definitions, and essential terms from this file in ${language}. Format neatly with emojis and bullet points.`;

      const response = await generateWithFallback(
        ai,
        { parts: [filePart, { text: promptText }] },
        {}
      );

      return res.json({ success: true, markdown: response.text });
    } else {
      // Custom query
      const customPrompt = req.body.prompt || `Analyze this file and summarize its content in ${language}.`;
      const response = await generateWithFallback(
        ai,
        { parts: [filePart, { text: customPrompt }] },
        {}
      );

      return res.json({ success: true, markdown: response.text });
    }
  } catch (err: any) {
    console.error("File Analysis Error:", err);
    res.status(500).json({ error: err.message || "Failed to analyze file", success: false });
  }
});

// Gemini TTS API (Female voice "Kore" or "Zephyr")
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say gently and clearly: ${text.slice(0, 500)}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice }, // 'Kore' is female, 'Zephyr' is female
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio returned from Gemini TTS.");
    }

    res.json({ success: true, audioBase64: base64Audio });
  } catch (err: any) {
    console.error("TTS Error:", err);
    res.status(500).json({ error: err.message || "TTS synthesis failed", success: false });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nafis ChatGPT Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
