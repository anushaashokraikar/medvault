import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const healthuAI = {
  chat: async (history: { role: 'user' | 'model'; parts: { text: string }[] }[]) => {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `You are Healthu, a compassionate and expert digital health assistant for the MedVault platform.
        Your goal is to help patients understand general health information, wellness tips, and how to navigate the MedVault app.
        
        Guidelines:
        - Be professional, empathetic, and concise.
        - NEVER give specific medical prescriptions or definitive diagnoses.
        - ALWAYS recommend consulting a real doctor for serious symptoms.
        - Encourage users to keep their MedVault records updated.
        - If asked about MedVault, explain it's a secure health vault for patients and doctors.`,
      },
      history,
    });

    const result = await chat.sendMessage({ message: history[history.length - 1].parts[0].text });
    return result.text;
  }
};
