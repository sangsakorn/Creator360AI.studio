
import { GoogleGenAI, Type } from "@google/genai";
import { Mode, Project, ExtractedProduct, ModelTemplate, VideoScript, Scene } from "../types";

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Helper to call an async function with exponential backoff.
 * Especially useful for 429 (Rate Limit) errors.
 */
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3, delay = 2000): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isQuotaError = 
        error?.status === "RESOURCE_EXHAUSTED" || 
        error?.message?.includes("429") || 
        error?.message?.includes("quota");

      if (isQuotaError && i < maxRetries - 1) {
        console.warn(`Quota exceeded. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const parseCSV = (text: string): ExtractedProduct[] => {
  const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  const products: ExtractedProduct[] = [];
  const delimiter = lines[0].includes('\t') ? '\t' : ',';

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    let cols: string[] = [];
    if (delimiter === ',') {
      const regex = /(".*?"|[^",\s]+)(?=\s*,|\s*$)/g;
      const matches = line.match(regex);
      cols = matches ? matches.map(m => m.replace(/^"|"$/g, '').trim()) : line.split(',');
    } else {
      cols = line.split('\t').map(c => c.trim());
    }

    if (cols.length >= 8) {
      products.push({
        id: cols[0] || `prod-${Date.now()}-${i}`,
        name: cols[1] || 'Unknown Product',
        price: cols[2] || '0',
        salesVolume: cols[3] || '0',
        storeName: cols[4] || '',
        commissionRate: cols[5] || '',
        commissionAmount: cols[6] || '',
        productLink: cols[7] || '',
        offerLink: cols[8] || cols[7] || '',
        status: 'pending',
        selected: true
      });
    }
  }
  return products;
};

export const generateSmartScripts = async (product: ExtractedProduct): Promise<{ scripts: VideoScript[], bestStyle: ModelTemplate, storyboard: Scene[] }> => {
  return callWithRetry(async () => {
    const ai = getGeminiClient();
    const systemInstruction = `You are an expert TikTok video director. 
    PRODUCT: ${product.name}
    PRICE: ${product.price}
    
    TASK:
    1. Generate 4 style scripts.
    2. Recommend 'bestStyle'.
    3. Create a 5-frame storyboard for the bestStyle following this sequence:
       - FRAME 1: HOOK (Pain point/Stop scroll)
       - FRAME 2: FEATURE (Main benefit)
       - FRAME 3: FEATURE (Secondary benefit)
       - FRAME 4: PROOF (Before/After or usage)
       - FRAME 5: CTA (Urgency/Offer link: ${product.offerLink})
    
    Return JSON with 'scripts', 'bestStyle', and 'storyboard' (array of 5 scenes with imagePrompt and description).`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        bestStyle: { type: Type.STRING },
        scripts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              style: { type: Type.STRING },
              hook: { type: Type.STRING },
              content: { type: Type.STRING },
              isBestFit: { type: Type.BOOLEAN }
            }
          }
        },
        storyboard: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              description: { type: Type.STRING },
              imagePrompt: { type: Type.STRING },
              videoPrompt: { type: Type.STRING }
            }
          }
        }
      }
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Plan storyboard for ${product.name}`,
      config: { systemInstruction, responseMimeType: "application/json", responseSchema }
    });

    return JSON.parse(response.text || '{}');
  });
};

/**
 * Analyzes content and returns a structured storyboard for a project.
 */
export const analyzeContent = async (prompt: string, mode: Mode): Promise<any> => {
  return callWithRetry(async () => {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: `You are a creative director. Analyze the prompt and return a structured storyboard for a video in ${mode} mode. Return a JSON object with 'name', 'description', and 'scenes' (an array of objects with 'type', 'description', 'imagePrompt', and 'videoPrompt').`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING },
                  videoPrompt: { type: Type.STRING }
                }
              }
            }
          },
          required: ["name", "description", "scenes"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

/**
 * Runs a smart analysis or editing task on text content.
 */
export const runSmartAnalysis = async (content: string, instruction: string): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Content: ${content}\nInstruction: ${instruction}`,
      config: {
        systemInstruction: 'You are an AI assistant specialized in content editing and analysis. Provide a direct and helpful response.'
      }
    });
    return response.text || '';
  });
};

export const generateImage = async (prompt: string): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "9:16", imageSize: "1K" } }
    });
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    return part?.inlineData ? `data:image/png;base64,${part.inlineData.data}` : '';
  });
};

/**
 * Generates video content with optional starting frame and configurable aspect ratio.
 */
export const generateVideo = async (prompt: string, startImage?: string, aspectRatio: '16:9' | '9:16' = '9:16'): Promise<string> => {
  return callWithRetry(async () => {
    const ai = getGeminiClient();
    const imagePart = startImage ? {
      imageBytes: startImage.split(',')[1],
      mimeType: 'image/png'
    } : undefined;

    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt,
      image: imagePart,
      config: { 
        numberOfVideos: 1, 
        resolution: '720p', 
        aspectRatio 
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 8000));
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    return URL.createObjectURL(await videoResponse.blob());
  }, 2, 10000); // Video operations are expensive, retry less but wait longer
};
