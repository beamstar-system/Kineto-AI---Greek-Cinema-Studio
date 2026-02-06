export interface GeneratedAsset {
  id: string;
  type: 'script' | 'image' | 'video';
  title: string;
  content: string; // Text for script, Base64/URL for image/video
  prompt: string;
  timestamp: number;
}

export enum AppView {
  DASHBOARD = 'dashboard',
  SCRIPT = 'script',
  VISUALS = 'visuals', // Images
  STUDIO = 'studio',   // Video (Veo)
}

export interface ScriptParams {
  title: string;
  genre: string;
  setting: string;
  plot: string;
}

export interface VideoParams {
  prompt: string;
  aspectRatio: '16:9' | '9:16';
  imageContext?: string; // base64
}
