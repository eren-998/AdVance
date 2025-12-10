import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Database, 
  Megaphone, 
  Settings, 
  ScanSearch, 
  Video, 
  Image as ImageIcon, 
  PenTool, 
  Box, 
  LayoutTemplate,
  Loader2,
  Download,
  Edit,
  Trash2,
  Plus,
  Play
} from 'lucide-react';
import { AppWindow, StudioFeature } from './types';

export const NAV_ITEMS = [
  { id: AppWindow.PROJECT_STUDIO, label: 'Project Studio', icon: <LayoutDashboard size={20} /> },
  { id: AppWindow.MARKET_RESEARCHER, label: 'Market Researcher', icon: <Search size={20} /> },
  { id: AppWindow.DATA_ASSETS, label: 'Data & Assets', icon: <Database size={20} /> },
  { id: AppWindow.AD_CAMPAIGN, label: 'Campaign Manager', icon: <Megaphone size={20} /> },
  { id: AppWindow.SETTINGS, label: 'Settings', icon: <Settings size={20} /> },
];

export const STUDIO_FEATURES = [
  { id: StudioFeature.PRODUCT_ANALYSIS, label: 'Analysis', icon: <ScanSearch size={18} /> },
  { id: StudioFeature.VIDEO_ADS, label: 'Video Ads', icon: <Video size={18} /> },
  { id: StudioFeature.AD_POSTERS, label: 'Posters', icon: <ImageIcon size={18} /> },
  { id: StudioFeature.COPYWRITING, label: 'Copywriting', icon: <PenTool size={18} /> },
  { id: StudioFeature.MOCKUP_GENERATOR, label: 'Mockups', icon: <Box size={18} /> },
  { id: StudioFeature.LANDING_PAGE, label: 'Landing Page', icon: <LayoutTemplate size={18} /> },
];
