
export enum Mode {
  PROMO = 'PROMO',
  STORY = 'STORY',
  ASSETS = 'ASSETS',
  ASSEMBLY = 'ASSEMBLY',
  LAB = 'LAB'
}

export type ModelTemplate = 'PROFESSIONAL_F' | 'PROFESSIONAL_M' | 'MILLENNIAL_F' | 'PRODUCT_ONLY' | 'SPORTY';

export interface VideoScript {
  style: ModelTemplate;
  hook: string;
  content: string;
  isBestFit: boolean;
}

export interface GeneratedVideo {
  id: string;
  productId: string;
  productName: string;
  thumbnail: string;
  frames: Scene[]; // Store the 5 storyboard frames
  mainVideoUrl: string;
  style: ModelTemplate;
  createdAt: number;
}

export interface ExtractedProduct {
  id: string;
  name: string;
  price: string;
  salesVolume: string;
  storeName: string;
  commissionRate: string;
  commissionAmount: string;
  productLink: string;
  offerLink: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  selected: boolean;
  thumbnail?: string; // AI Generated cover
  error?: string;
  outputUrl?: string;
  hookText?: string;
  scripts?: VideoScript[];
  bestStyle?: ModelTemplate;
  storyboardPlan?: Scene[]; // Planned 5 frames
}

export interface Scene {
  id: string;
  type: 'HOOK' | 'FEATURE' | 'PROOF' | 'BENEFIT' | 'CTA';
  description: string;
  imagePrompt: string;
  videoPrompt: string;
  assetUrl?: string;
  videoUrl?: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

export interface Asset {
  id: string;
  url: string;
  prompt: string;
  type: 'image' | 'video';
}

export interface AssemblyState {
  clipOrder: string[];
  trims: Record<string, { start: number; end: number }>;
  transitions: Record<string, 'none' | 'fade' | 'crossfade' | 'dissolve'>;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  mode: Mode;
  scenes: Scene[];
  createdAt: number;
  productLink?: string;
  offerLink?: string;
  modelTemplate?: ModelTemplate;
  hookText?: string;
  assembly?: AssemblyState;
}
