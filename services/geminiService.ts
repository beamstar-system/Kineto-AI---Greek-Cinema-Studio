import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedAsset } from "../types";

// Helper to get a fresh client. 
// Important: We create a new instance each call to pick up the latest key if the user switched it.
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    return await win.aistudio.hasSelectedApiKey();
  }
  return !!process.env.API_KEY;
};

export const requestApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  } else {
    console.warn("AI Studio key picker not available.");
  }
};

/**
 * Generates a movie script/screenplay.
 */
export const generateScript = async (
  title: string,
  genre: string,
  setting: string,
  plot: string
): Promise<GeneratedAsset> => {
  const ai = getClient();
  const prompt = `
    Write a movie scene script for a Greek Netflix-style movie.
    Title: ${title}
    Genre: ${genre}
    Setting: ${setting}
    Plot Summary: ${plot}
    
    Format: Standard Screenplay Format.
    Language: English (with occasional Greek phrases for authenticity).
    Tone: Cinematic, engaging, high production value.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are a world-class screenwriter specializing in Greek cinema.",
    }
  });

  return {
    id: crypto.randomUUID(),
    type: 'script',
    title: title,
    content: response.text || "No script generated.",
    prompt: plot,
    timestamp: Date.now(),
  };
};

/**
 * Generates a cinematic storyboard image.
 */
export const generateStoryboardImage = async (prompt: string): Promise<GeneratedAsset> => {
  const ai = getClient();
  
  // Using the pro image preview for higher quality
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: `Cinematic shot, highly detailed, 4k, Greek movie style: ${prompt}` }],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      }
    },
  });

  let imageUrl = "";
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }
  }

  if (!imageUrl) {
    throw new Error("No image data returned from API");
  }

  return {
    id: crypto.randomUUID(),
    type: 'image',
    title: `Storyboard: ${prompt.slice(0, 20)}...`,
    content: imageUrl,
    prompt: prompt,
    timestamp: Date.now(),
  };
};

/**
 * Generates a video using Veo.
 */
export const generateMovieClip = async (
  prompt: string,
  aspectRatio: '16:9' | '9:16' = '16:9',
  inputImageBase64?: string
): Promise<GeneratedAsset> => {
  const ai = getClient();
  
  // Strip prefix if present in base64 string
  const cleanBase64 = inputImageBase64 ? inputImageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, '') : undefined;

  let operation;

  try {
    if (cleanBase64) {
        // Image-to-Video
        operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: `Cinematic Greek movie shot: ${prompt}`,
            image: {
                imageBytes: cleanBase64,
                mimeType: 'image/png', 
            },
            config: {
                numberOfVideos: 1,
                resolution: '1080p',
                aspectRatio: aspectRatio
            }
        });
    } else {
        // Text-to-Video
        operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: `Cinematic Greek movie shot: ${prompt}`,
            config: {
                numberOfVideos: 1,
                resolution: '1080p',
                aspectRatio: aspectRatio
            }
        });
    }

    // Polling loop
    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5 seconds
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    
    if (!downloadLink) {
        throw new Error("Video generation failed: No download link returned.");
    }

    // Fetch the actual bytes
    const videoRes = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await videoRes.blob();
    
    // Create a local object URL for playback
    const videoUrl = URL.createObjectURL(videoBlob);

    return {
        id: crypto.randomUUID(),
        type: 'video',
        title: `Clip: ${prompt.slice(0, 20)}...`,
        content: videoUrl,
        prompt: prompt,
        timestamp: Date.now(),
    };
  } catch (e: any) {
      console.error("Veo Error:", e);
      throw new Error(e.message || "Failed to generate video");
  }
};