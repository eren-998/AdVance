
import { GoogleGenAI, Type } from "@google/genai";
import { Asset } from "../types";

// Helper to get client with current key
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// Helper: Generate a creative prompt for image generation based on analysis
export const generateAutoPrompt = async (task: 'poster' | 'mockup', productContext: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Based on this product analysis: ${productContext}. 
  Write a highly detailed, creative, and professional text prompt to generate a ${task === 'poster' ? 'high-converting advertising poster' : 'photorealistic product mockup'} using an AI image generator. 
  Focus on lighting, composition, and setting. Return ONLY the prompt text.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });
  return response.text || "";
};

// 1. Product Analysis
export const analyzeProduct = async (imageBase64: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Analyze this product image in detail. Provide the output in the following JSON format:
  {
    "overview": "Detailed product overview",
    "targetCustomer": "Description of the ideal customer avatar",
    "niche": "Product niche and category",
    "marketingHooks": ["Hook 1", "Hook 2", ... (10 hooks)]
  }
  Ensure the tone is professional and marketing-oriented.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: 'application/json'
    }
  });

  return response.text || "{}";
};

// 2. Video Ads (Veo)
export const generateVideoScripts = async (productContext: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Based on this product analysis: ${productContext}. 
  Write 5 distinct video ad scripts (30 seconds each) formatted as JSON array of objects with 'title', 'hook', 'visual_description', and 'voiceover' fields.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: { responseMimeType: 'application/json' }
  });
  return response.text || "[]";
};

export const generateVeoVideo = async (prompt: string): Promise<string | null> => {
  // CRITICAL: Veo requires user selected key
  // @ts-ignore
  if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
     // Key is managed by the browser extension/environment for this origin
  }
  
  const ai = getAiClient(); 

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (videoUri) {
      return `${videoUri}&key=${process.env.API_KEY}`;
    }
    return null;
  } catch (e) {
    console.error("Veo generation failed", e);
    throw e;
  }
};

// 3. Ad Posters (Imagen/Gemini Image)
export const generateAdPoster = async (productImage: string, promptModifier: string): Promise<string | null> => {
  const ai = getAiClient();
  try {
    // Using gemini-2.5-flash-image for reliable access without 403 errors
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [
          { text: `Create a professional high-quality advertisement poster. ${promptModifier}. Ensure the product is the center of attention and looks premium.` },
          { inlineData: { mimeType: 'image/jpeg', data: productImage } }
        ]
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned");
  } catch (e) {
    console.error("Image generation failed", e);
    // Fallback or re-throw to be caught by UI
    throw e;
  }
};

// Edit Image (Mockup/Poster refinement)
export const editImage = async (sourceImageBase64: string, editInstruction: string): Promise<string | null> => {
  const ai = getAiClient();
  try {
      const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
              parts: [
                  { text: `Edit this image. ${editInstruction}` },
                  { inlineData: { mimeType: 'image/png', data: sourceImageBase64 } }
              ]
          }
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
              return `data:image/png;base64,${part.inlineData.data}`;
          }
      }
      return null;
  } catch (e) {
      return null;
  }
}

// 4. Copywriting
export const generateCopywriting = async (type: string, productContext: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Act as a world-class copywriter. Task: ${type}.
  Product Context: ${productContext}.
  Output format: specific HTML string (without markdown code blocks, just raw HTML tags like <h3>, <p>, <ul>) styled for readability.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', 
    contents: prompt,
  });

  return response.text || "";
};

// 5. Mockup Generator
export const generateMockup = async (productImage: string, modelImage: string | null, textPrompt: string): Promise<string | null> => {
  const ai = getAiClient();
  const parts: any[] = [
    { text: `Create a photorealistic product mockup. ${textPrompt}. The product should be naturally integrated into the scene lighting and perspective.` },
    { inlineData: { mimeType: 'image/jpeg', data: productImage } }
  ];

  if (modelImage) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: modelImage } });
  }

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image', // Fixed model to avoid 403
        contents: { parts },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    return null;
  } catch (e) {
    console.error("Mockup generation failed", e);
    return null;
  }
};

// 6. Landing Page
export const generateLandingPage = async (productContext: string): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Create a massive, single-file HTML landing page using Tailwind CSS (via CDN) for the following product: ${productContext}.
  
  STRUCTURE & CONTENT REQUIREMENTS:
  1. **Hero Section**: Stunning headline, subheadline, call to action, and place for product image.
  2. **Features Grid**: At least 6 key features with icons (use Unicode or SVGs inline).
  3. **Why Choose Us**: Detailed section explaining value proposition.
  4. **Social Proof**: A section with 3 distinct Customer Reviews (generate realistic text and names).
  5. **Market Stats**: A 'Market Cap' or 'Impact' section with big number statistics.
  6. **Footer**: Professional footer with links.
  7. **Animations**: Use Tailwind classes like 'hover:scale-105', 'transition-all', 'animate-pulse' sparingly for buttons.
  8. **Badge**: Somewhere prominent, include a small badge saying "Powered by Gemini 3 Pro".

  PLACEHOLDER:
  Use <img src="PRODUCT_IMAGE_PLACEHOLDER" alt="Product" class="mx-auto rounded-lg shadow-2xl" /> for the main product shot.

  DESIGN:
  Modern, clean, high-converting, plenty of white space.
  
  Return ONLY the HTML code, no markdown backticks.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
  });

  let code = response.text || "";
  code = code.replace(/```html/g, '').replace(/```/g, '');
  return code;
};

// Market Research
export const conductMarketResearch = async (query: string): Promise<{ text: string; sources: any[] }> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Conduct detailed market research on: ${query}. Analyze competition, trends, and demographics.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  return {
    text: response.text || "",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
