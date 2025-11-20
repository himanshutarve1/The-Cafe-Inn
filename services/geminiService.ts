
import { GoogleGenAI, Type } from "@google/genai";
import type { InventoryItem, ChefSpecial } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateChefSpecials = async (inventory: InventoryItem[]): Promise<ChefSpecial[]> => {
    if (!API_KEY) {
        throw new Error("Gemini API key is not configured.");
    }
    
  const inventoryList = inventory.map(item => `${item.name} (${item.quantity} ${item.unit})`).join(', ');

  const prompt = `
    You are an expert chef for a modern, cozy cafe. Based on the following available inventory, suggest 3 creative and appealing "Chef's Special" dishes for today. 
    For each dish, provide a catchy name and a brief, enticing description (around 15-20 words). 
    Focus on items that sound delicious and can be plausibly made from the ingredients.

    Inventory: ${inventoryList}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            specials: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "The catchy name of the special dish."
                  },
                  description: {
                    type: Type.STRING,
                    description: "A brief, enticing description of the dish."
                  }
                },
                required: ["name", "description"]
              }
            }
          },
          required: ["specials"]
        },
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    
    if (result && result.specials && Array.isArray(result.specials)) {
        return result.specials as ChefSpecial[];
    } else {
        console.error("Unexpected JSON structure from Gemini API:", result);
        throw new Error("Failed to parse specials from API response.");
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Could not generate chef's specials.");
  }
};