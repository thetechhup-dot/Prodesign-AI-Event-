export type Language = 'en' | 'ar';
export type Mode = 'quick' | 'director';

export interface ProjectInput {
  projectName: string;
  client: string;
  eventType: string;
  objective: string;
  message: string;
  tagline: string;
  location: string;
  audience: string;
  attendance: string;
  duration: string;
  zones: string;
  experiences: string;
  brandColors: string;
  brandingElements: string;
  environmentType: string;
  characterType: string;
  style: string;
  luxuryLevel: string;
  language: Language;
  notes: string;
  mode: Mode;
}

export interface CreativeOutput {
  bigIdea: string;
  creativeDirection: string;
  artDirection: string;
  visualDNA: string;
  emotionalTone: string;
  audiencePerception: string;
}

export interface VisualSystem {
  environment: string;
  lighting: string;
  camera: string;
  composition: string;
  colorSystem: string;
  materials: string;
  brandingIntegration: string;
  characterRules: string;
  realismLevel: string;
  consistencyRules: string;
  negativePrompts: string;
}

export interface Scene {
  id: string;
  name: string;
  description: string;
  purpose: string;
  prompt: string;
  detailedPrompt: string;
  imageUrl?: string;
}

export interface AppState {
  step: number;
  input: ProjectInput;
  creativeOutput?: CreativeOutput;
  visualSystem?: VisualSystem;
  scenes: Scene[];
  isGenerating: boolean;
  error?: string;
}
