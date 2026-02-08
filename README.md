<div align="center">

# 🚀 AdVance

### Next-Gen AI Marketing Suite Powered by Google Gemini

[![Made with React](https://img.shields.io/badge/Made%20with-React%2019-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Powered by Gemini](https://img.shields.io/badge/Powered%20by-Google%20Gemini-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)



## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Features Deep Dive](#-features-deep-dive)
- [API Integration](#-api-integration)


---

## 🌟 Overview

**AdVance** is a comprehensive AI-powered marketing suite that leverages Google Gemini's cutting-edge AI capabilities to revolutionize your marketing workflow. From product analysis to video ad generation, poster creation to landing page development - AdVance brings the power of generative AI to every aspect of your marketing campaigns.

### Why AdVance?

- 🎯 **All-in-One Solution**: Six powerful AI tools in one unified platform
- 🚀 **Gemini-Powered**: Harnesses Google's most advanced AI models (Gemini 2.0 Flash, Imagen, Veo)
- 💎 **Premium UI/UX**: Beautiful, modern interface with dark mode and customizable themes
- ⚡ **Real-time Generation**: Lightning-fast AI content generation
- 📊 **Project Management**: Organize campaigns with built-in project workspace
- 🎨 **Creative Freedom**: From concept to execution, all in one place

---

## ✨ Key Features

### 🎬 **Project Studio**
Your creative command center with six AI-powered tools:

#### 1. **Product Analysis** 🔍
- Upload product images for instant AI analysis
- Get detailed insights on features, target audience, and USPs
- Powered by Gemini's advanced vision capabilities

#### 2. **Video Ads (Veo)** 🎥
- Generate professional video ad scripts
- Create stunning videos with Google's Veo 2 model
- Multiple script variations for A/B testing

#### 3. **Ad Posters** 🖼️
- AI-generated marketing posters using Imagen 3
- Auto-prompt generation from product context
- Batch generation for multiple variations

#### 4. **Copywriting** ✍️
- Generate compelling ad copy for multiple platforms
- Social media captions, email campaigns, and more
- Context-aware content based on product analysis

#### 5. **Mockup Generator** 📱
- Create product mockups with AI
- Combine product images with lifestyle scenes
- Professional-grade visual compositions

#### 6. **Landing Page Builder** 🌐
- Generate complete HTML landing pages
- Live preview with code editor
- Download ready-to-deploy HTML files

### 📊 **Market Researcher**
- AI-powered market research with Google Search grounding
- Real-time data and insights
- Competitive analysis and trend identification

### 📁 **Asset Library**
- Centralized storage for all generated assets
- Filter by project and asset type
- Quick access to images, videos, text, and HTML

### 📢 **Campaign Manager**
- Plan and track marketing campaigns
- Multi-platform support (Facebook, Instagram, Google, TikTok, LinkedIn)
- Budget tracking and status monitoring

### ⚙️ **Settings & Customization**
- Dark/Light mode toggle
- Four accent color themes (Aurora, Blue, Purple, Emerald)
- Personalized workspace experience

---

## 🛠️ Tech Stack

### Frontend
- **React 19.2** - Latest React with concurrent features
- **TypeScript 5.8** - Type-safe development
- **Vite 6.2** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful icon system

### AI & APIs
- **Google Gemini 2.0 Flash** - Text generation and analysis
- **Imagen 3** - Image generation and editing
- **Veo 2** - Video generation
- **Google Search Grounding** - Real-time web data

### Development Tools
- **ESLint** - Code quality
- **TypeScript** - Type checking
- **Vite** - Hot module replacement

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Google Gemini API Key** ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/AdVance.git
   cd AdVance
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
AdVance/
├── components/
│   ├── ProjectStudio.tsx      # Main creative workspace
│   ├── MarketResearcher.tsx   # Market research tool
│   ├── AssetLibrary.tsx       # Asset management
│   ├── CampaignManager.tsx    # Campaign tracking
│   └── Settings.tsx           # App settings
├── services/
│   └── geminiService.ts       # Gemini API integration
├── types.ts                   # TypeScript definitions
├── constants.tsx              # App constants
├── App.tsx                    # Main app component
├── index.tsx                  # Entry point
├── index.html                 # HTML template
├── vite.config.ts             # Vite configuration
├── tsconfig.json              # TypeScript config
├── package.json               # Dependencies
└── README.md                  # This file
```

---

## 🎯 Features Deep Dive

### Project Studio Workflow

1. **Create a Project**: Start by creating a new marketing project
2. **Upload Product Image**: Add your product image for AI analysis
3. **Analyze**: Get instant AI-powered insights
4. **Generate Assets**: Create videos, posters, copy, mockups, and landing pages
5. **Save to Library**: All assets are automatically saved to your project
6. **Launch Campaign**: Use Campaign Manager to track your marketing efforts

### AI Models Used

| Feature | AI Model | Purpose |
|---------|----------|---------|
| Product Analysis | Gemini 3.0 Flash | Vision + Text analysis |
| Video Scripts | Gemini 3.0 Flash | Creative writing |
| Video Generation | Veo 3 | Text-to-video |
| Poster Generation | Imagen 4 | Text-to-image |
| Image Editing | Imagen 4 | Image-to-image |
| Copywriting | Gemini 3.0 Flash | Marketing copy |
| Mockup Generation | Imagen 4 | Image composition |
| Landing Pages | Gemini 3.0 Flash | Code generation |
| Market Research | Gemini 3.0 Flash + Grounding | Web search + analysis |

---

## 🔌 API Integration

### Gemini Service Architecture

The `geminiService.ts` provides a clean abstraction layer for all AI operations:

```typescript
// Example: Product Analysis
const analysis = await analyzeProduct(imageBase64);

// Example: Generate Video Scripts
const scripts = await generateVideoScripts(productContext);

// Example: Create Ad Poster
const poster = await generateAdPoster(productImage, prompt);
```

### API Key Management

The app uses Vite's environment variable system for secure API key handling:

```typescript
// Configured in vite.config.ts
define: {
  'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
}
```

