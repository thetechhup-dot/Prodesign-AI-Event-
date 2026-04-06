import { GoogleGenAI, Type } from "@google/genai";
import { ProjectInput, CreativeOutput, VisualSystem, Scene } from "../types";

const apiKey = process.env.GEMINI_API_KEY || "";

export async function generateCreativeDirection(input: ProjectInput): Promise<CreativeOutput> {
  const ai = new GoogleGenAI({ apiKey });
  const isDirector = input.mode === 'director';
  
  const prompt = `
    As a world-class Creative Director for a Saudi-based agency (Prodesign), analyze the following project inputs and generate a ${isDirector ? 'deeply professional, high-end' : 'quick, effective'} creative strategy.
    
    Project: ${input.projectName}
    Client: ${input.client}
    Event Type: ${input.eventType}
    Objective: ${input.objective}
    Message: ${input.message}
    Tagline: ${input.tagline}
    Location: ${input.location}
    Audience: ${input.audience}
    Style: ${input.style}
    Luxury Level: ${input.luxuryLevel}
    Notes: ${input.notes}

    ${isDirector ? 'Focus on cultural nuances of Saudi Arabia, corporate excellence, and premium aesthetics.' : 'Focus on clarity and immediate visual impact.'}

    Provide the output in JSON format with the following keys:
    - bigIdea: A powerful, singular concept that anchors the event.
    - creativeDirection: Detailed explanation of the creative approach.
    - artDirection: Visual strategy and aesthetic principles.
    - visualDNA: The core visual elements that define the look.
    - emotionalTone: The feelings the event should evoke.
    - audiencePerception: What the audience should think/feel after the event.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bigIdea: { type: Type.STRING },
          creativeDirection: { type: Type.STRING },
          artDirection: { type: Type.STRING },
          visualDNA: { type: Type.STRING },
          emotionalTone: { type: Type.STRING },
          audiencePerception: { type: Type.STRING },
        },
        required: ["bigIdea", "creativeDirection", "artDirection", "visualDNA", "emotionalTone", "audiencePerception"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateVisualSystem(input: ProjectInput, creative: CreativeOutput): Promise<VisualSystem> {
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
    Based on the Creative Direction for "${input.projectName}", build a stable Visual System for AI image generation.
    
    Creative Direction: ${creative.creativeDirection}
    Art Direction: ${creative.artDirection}
    Brand Colors: ${input.brandColors}
    Environment: ${input.environmentType}
    Style: ${input.style}

    Provide the output in JSON format with the following keys:
    - environment: Detailed description of the physical space.
    - lighting: Specific lighting setup (e.g., soft, cinematic, warm).
    - camera: Camera settings (e.g., 35mm, wide angle, depth of field).
    - composition: Framing and layout rules.
    - colorSystem: How brand colors are applied.
    - materials: Textures and finishes (e.g., polished marble, brushed metal).
    - brandingIntegration: How logos and brand elements are placed.
    - characterRules: Rules for people in the scenes (Saudi attire, professional).
    - realismLevel: Level of detail and realism.
    - consistencyRules: Critical rules to maintain visual unity across all scenes.
    - negativePrompts: A comma-separated list of things to avoid (e.g., no inconsistent lighting, no off-brand colors).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          environment: { type: Type.STRING },
          lighting: { type: Type.STRING },
          camera: { type: Type.STRING },
          composition: { type: Type.STRING },
          colorSystem: { type: Type.STRING },
          materials: { type: Type.STRING },
          brandingIntegration: { type: Type.STRING },
          characterRules: { type: Type.STRING },
          realismLevel: { type: Type.STRING },
          consistencyRules: { type: Type.STRING },
          negativePrompts: { type: Type.STRING },
        },
        required: ["environment", "lighting", "camera", "composition", "colorSystem", "materials", "brandingIntegration", "characterRules", "realismLevel", "consistencyRules", "negativePrompts"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateScenePrompts(input: ProjectInput, visual: VisualSystem, sceneNames: string[]): Promise<Scene[]> {
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `
    Generate detailed AI image generation prompts for the following scenes in the "${input.projectName}" event.
    Use the Visual System provided to ensure absolute consistency.
    
    Visual System:
    - Environment: ${visual.environment}
    - Lighting: ${visual.lighting}
    - Camera: ${visual.camera}
    - Materials: ${visual.materials}
    - Consistency Rules: ${visual.consistencyRules}

    Scenes to generate: ${sceneNames.join(", ")}

    Provide the output in JSON format as an array of objects with keys:
    - id: lowercase name (e.g., "entrance")
    - name: display name
    - description: what is happening in the scene
    - purpose: the goal of this specific area
    - prompt: a concise, powerful prompt for AI generation
    - detailedPrompt: a comprehensive, multi-paragraph prompt for maximum detail
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            purpose: { type: Type.STRING },
            prompt: { type: Type.STRING },
            detailedPrompt: { type: Type.STRING },
          },
          required: ["id", "name", "description", "purpose", "prompt", "detailedPrompt"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function generateSceneImage(prompt: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-image-preview",
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
}
