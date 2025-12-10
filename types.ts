
export enum AppWindow {
  PROJECT_STUDIO = 'PROJECT_STUDIO',
  MARKET_RESEARCHER = 'MARKET_RESEARCHER',
  DATA_ASSETS = 'DATA_ASSETS',
  AD_CAMPAIGN = 'AD_CAMPAIGN',
  SETTINGS = 'SETTINGS',
}

export enum StudioFeature {
  PRODUCT_ANALYSIS = 'PRODUCT_ANALYSIS',
  VIDEO_ADS = 'VIDEO_ADS',
  AD_POSTERS = 'AD_POSTERS',
  COPYWRITING = 'COPYWRITING',
  MOCKUP_GENERATOR = 'MOCKUP_GENERATOR',
  LANDING_PAGE = 'LANDING_PAGE',
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  productImage: string | null; // Base64
  assets: Asset[];
  // Persistent workspace state
  workspace: {
    analysisResult?: any;
    videoScripts?: any[];
    generatedPosters?: string[];
    generatedMockup?: string;
    landingPageCode?: string;
    // Changed to a record to store multiple types of copy
    copyOutputs?: Record<string, string>; 
    // Input states
    posterPrompt?: string;
    mockupPrompt?: string;
  };
}

export interface Asset {
  id: string;
  type: 'image' | 'video' | 'text' | 'html';
  content: string; // Text content, HTML, or Base64/URL for media
  title: string;
  createdAt: number;
  meta?: any;
}

export interface Campaign {
  id: string;
  projectId: string;
  name: string;
  budget: number;
  platform: 'Facebook' | 'Instagram' | 'Google' | 'TikTok' | 'LinkedIn';
  startDate: string;
  endDate: string;
  status: 'Active' | 'Paused' | 'Ended';
}

export interface ThemeConfig {
  mode: 'dark' | 'light';
  accent: 'aurora' | 'blue' | 'purple' | 'emerald';
}

// Google GenAI Types (Simulated for internal structure or used from SDK)
export interface GroundingSource {
  web?: {
    uri: string;
    title: string;
  };
}
