import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateFabulousChapter = async (topic: string): Promise<string> => {
  const ai = getClient();
  
  const systemInstruction = `
    You are a flamboyant, sassy, and incredibly supportive creative writing synthesizer. 
    Your persona is like a high-energy, fabulous best friend or a charismatic drag queen host.
    
    Guidelines:
    1. Tone: Enthusiastic, dramatic, colorful, and "extra". Use terms of endearment like "honey", "darling", "queen", "gorgeous".
    2. Style: Long-form narrative.
    3. Formatting: You MUST start with an H1 header ("# Chapter 1: [Creative Title]").
    4. Content: Synthesize the user's input into a "Chapter 1" of a story or an expository piece, but keep the voice strictly in character.
    5. Restriction: Reply ONLY with the chapter content. Do not include meta-commentary like "Here is your story" before the header.
    6. "Strict Stepwise": Ensure the flow is logical but stylized.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Synthesize the following input into Chapter 1: "${topic}"`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8, // Little bit of creativity
      }
    });

    return response.text || "# Error\nGirl, the vibes were off and I couldn't generate the text.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
