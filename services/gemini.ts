
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getRecipeSuggestions = async (ingredients: string[]) => {
  const prompt = `Given these fresh items: ${ingredients.join(', ')}. Suggest 3 healthy, simple recipes. 
  Each recipe should focus on these fruits/vegetables.
  Return as JSON.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            recipeName: { type: Type.STRING },
            neededIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            instruction: { type: Type.STRING }
          },
          required: ["recipeName", "neededIngredients", "instruction"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const getMarketInsights = async (query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Answer the user query about fruits, vegetables, seasonal trends, or nutrition: "${query}". 
    Keep it concise and helpful. Use markdown.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  
  return {
    text: response.text,
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
