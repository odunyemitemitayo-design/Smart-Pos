import { GoogleGenAI, Type } from "@google/genai";
import { CartItem, Product, Category } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define the response schema for structured output
const suggestionSchema = {
  type: Type.OBJECT,
  properties: {
    message: {
      type: Type.STRING,
      description: "A short, catchy, sales-oriented suggestion message for the cashier to say to the customer."
    },
    recommendedProductIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of product IDs from the menu that complement the current cart."
    }
  },
  required: ["message", "recommendedProductIds"]
};

export const getUpsellSuggestion = async (
  currentCart: CartItem[],
  allProducts: Product[]
): Promise<{ message: string; recommendedProductIds: string[] } | null> => {
  if (!apiKey) {
    console.warn("Gemini API Key is missing.");
    return null;
  }

  if (currentCart.length === 0) {
    return {
      message: "What can I get started for you today?",
      recommendedProductIds: []
    };
  }

  const cartDescription = currentCart
    .map(item => `${item.quantity}x ${item.name} (${item.category})`)
    .join(", ");

  const menuContext = allProducts
    .map(p => `ID:${p.id} Name:${p.name} Cat:${p.category}`)
    .join("\n");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        You are an expert sales assistant at a cafe.
        Current Cart: ${cartDescription}
        
        Available Menu:
        ${menuContext}
        
        Task: Suggest 1 or 2 items to upsell that pair perfectly with the current cart.
        The message should be casual and friendly, ready for the cashier to read aloud.
        Return the response in JSON format matching the schema.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: suggestionSchema,
        temperature: 0.7,
      }
    });

    const jsonText = response.text;
    if (!jsonText) return null;

    const data = JSON.parse(jsonText);
    return {
      message: data.message,
      recommendedProductIds: data.recommendedProductIds || []
    };

  } catch (error) {
    console.error("Error fetching Gemini suggestion:", error);
    return null;
  }
};
