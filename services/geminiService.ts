
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

// Always use process.env.API_KEY directly as per guidelines
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const wrapWithSafety = async (fn: () => Promise<any>) => {
  try {
    return await fn();
  } catch (err: any) {
    const msg = err?.message || "";
    // GUIDELINE: Handle 403, PERMISSION_DENIED, and "Requested entity was not found"
    // by triggering the key selection dialog.
    if (
      msg.includes("403") || 
      msg.includes("PERMISSION_DENIED") || 
      msg.includes("Requested entity was not found") ||
      msg.includes("API_KEY_INVALID")
    ) {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
      }
      throw new Error("BILLING_REQUIRED: This advanced model requires a billing-enabled API key from a paid GCP project. Please select a valid key in the dialog.");
    }
    throw err;
  }
};

export const geminiService = {
  // Check for abusive content
  async checkSafety(content: string): Promise<{ isSafe: boolean; reason?: string }> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the following text for abusive language, hate speech, or harassment. If it is safe, respond with "SAFE". If it is abusive, respond with "ABUSIVE" and a short reason. Text: "${content}"`,
      });
      const text = response.text || "SAFE";
      if (text.toUpperCase().includes("ABUSIVE")) {
        return { isSafe: false, reason: text.split("ABUSIVE")[1].trim() };
      }
      return { isSafe: true };
    });
  },

  // Fast low-latency response with optional persona
  async getQuickResponse(prompt: string, systemInstruction?: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction || "You are a helpful and professional AI learning assistant."
        }
      });
      return response.text || "";
    });
  },

  // Complex Reasoning with Thinking Mode and optional persona
  async getDeepThinkingResponse(prompt: string, systemInstruction?: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
          systemInstruction: systemInstruction || "You are an advanced tutor specializing in deep reasoning and complex problem solving."
        },
      });
      return response.text || "";
    });
  },

  // Image Understanding
  async analyzeImage(base64Data: string, mimeType: string, prompt: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: prompt }
          ]
        }
      });
      return response.text || "";
    });
  },

  // Video Understanding
  async analyzeVideo(base64Data: string, mimeType: string, prompt: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: prompt }
          ]
        }
      });
      return response.text || "";
    });
  },

  // Image Generation (Pro)
  async generateImagePro(prompt: string, aspectRatio: string, imageSize: string): Promise<string | null> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [{ text: prompt }] },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: imageSize as any
          }
        }
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
      return null;
    });
  },

  // Text to Speech
  async textToSpeech(text: string): Promise<string | null> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    });
  },

  // Audio Transcription
  async transcribeAudio(base64Data: string, mimeType: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType } },
            { text: "Transcribe the audio in this file exactly as spoken." }
          ]
        }
      });
      return response.text || "";
    });
  },

  // Legacy/Existing methods maintained
  async generateQuiz(topic: string): Promise<any[]> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a 5-question multiple choice quiz about "${topic}". Provide output in strict JSON format.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.INTEGER },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer", "explanation"]
            }
          }
        }
      });
      try { return JSON.parse(response.text); } catch (e) { return []; }
    });
  },

  async generateFlashcards(text: string): Promise<any[]> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Extract 6 key terms and their definitions for flashcards: "${text.substring(0, 8000)}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { term: { type: Type.STRING }, definition: { type: Type.STRING } },
              required: ["term", "definition"]
            }
          }
        }
      });
      try { return JSON.parse(response.text); } catch (e) { return []; }
    });
  },

  async analyzePDFContent(text: string, question: string): Promise<string> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Context: "${text.substring(0, 10000)}". Question: ${question}`,
      });
      return response.text || "";
    });
  },

  async editImage(base64Image: string, mimeType: string, prompt: string): Promise<string | null> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ inlineData: { data: base64Image.split(',')[1], mimeType } }, { text: prompt }] },
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      }
      return null;
    });
  },

  async processForumPost(content: string): Promise<any> {
    return wrapWithSafety(async () => {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Process forum post: "${content}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              flagged: { type: Type.BOOLEAN },
              suggestedMaterials: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["reply", "flagged", "suggestedMaterials"]
          }
        }
      });
      try { return JSON.parse(response.text); } catch (e) { return { reply: "...", flagged: false, suggestedMaterials: [] }; }
    });
  }
};
