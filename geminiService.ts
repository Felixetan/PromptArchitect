
import { GoogleGenAI, Type } from "@google/genai";
import { AssetType, PromptResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBlueprint = async (
  fileContent: string,
  assetType: AssetType,
  targetAudience: string
): Promise<PromptResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following business document content and generate a comprehensive blueprint for a ${assetType} targeting ${targetAudience}. 
    Document Content: ${fileContent}`,
    config: {
      systemInstruction: `You are a world-class Direct Response Marketer and Software Architect. 
      Your goal is to take raw business ideas/documents and turn them into a 'Mega Prompt' that the user can paste into an AI (like Claude or GPT) to build their asset.
      Return the response in JSON format.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          masterPrompt: { type: Type.STRING },
          actionSteps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["title", "description"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "summary", "masterPrompt", "actionSteps", "recommendations"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};
