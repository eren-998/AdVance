
import React, { useState, useRef } from 'react';
import { Project, StudioFeature, Asset, ThemeConfig } from '../types';
import { STUDIO_FEATURES } from '../constants';
import { Upload, Wand2, Loader2, Download, Video, Image as ImageIcon, CheckCircle, AlertCircle, X, Sparkles, Edit, Save, Code, RefreshCw, PenTool, LayoutTemplate, Box, FileText } from 'lucide-react';
import { analyzeProduct, generateVideoScripts, generateVeoVideo, generateAdPoster, generateCopywriting, generateMockup, generateLandingPage, generateAutoPrompt, editImage } from '../services/geminiService';

interface ProjectStudioProps {
  project: Project;
  theme: ThemeConfig;
  onUpdateImage: (id: string, base64: string) => void;
  onUpdateWorkspace: (id: string, updates: Partial<Project['workspace']>) => void;
  onAddAsset: (asset: Asset) => void;
  onCloseProject: () => void;
}

const ProjectStudio: React.FC<ProjectStudioProps> = ({ project, theme, onUpdateImage, onUpdateWorkspace, onAddAsset, onCloseProject }) => {
  const [activeFeature, setActiveFeature] = useState<StudioFeature>(StudioFeature.PRODUCT_ANALYSIS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Landing Page View Mode
  const [lpViewMode, setLpViewMode] = useState<'preview' | 'code'>('preview');
  
  // Copywriting sub-tab
  const [copyType, setCopyType] = useState('Product Description');

  // Edit Modal State
  const [editingImage, setEditingImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Derived state from project workspace (persistence)
  const { analysisResult, videoScripts, generatedPosters, generatedMockup, landingPageCode, copyOutputs, posterPrompt, mockupPrompt } = project.workspace;
  
  // Use a map for copy outputs or default to empty object
  const currentCopyMap = copyOutputs || {};

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCleanBase64 = (dataUrl: string) => dataUrl.split(',')[1];

  // Helper for accent coloring
  const accentColorClass = theme.accent === 'aurora' ? 'text-emerald-500' : `text-${theme.accent}-500`;
  const accentBgClass = theme.accent === 'aurora' ? 'bg-emerald-600' : `bg-${theme.accent}-600`;
  const btnAnimation = "transform transition-all duration-200 hover:scale-105 active:scale-95";

  // --- Actions ---

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateImage(project.id, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!project.productImage) return;
    setLoading(true);
    try {
      const resultJson = await analyzeProduct(getCleanBase64(project.productImage));
      const parsed = JSON.parse(resultJson);
      onUpdateWorkspace(project.id, { analysisResult: parsed });
      onAddAsset({
        id: Date.now().toString(),
        type: 'text',
        content: resultJson,
        title: 'Product Analysis',
        createdAt: Date.now()
      });
    } catch (err) {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScripts = async () => {
    if (!analysisResult) { setError("Please analyze the product first."); return; }
    setLoading(true);
    try {
        const context = JSON.stringify(analysisResult);
        const scriptsJson = await generateVideoScripts(context);
        const parsed = JSON.parse(scriptsJson);
        onUpdateWorkspace(project.id, { videoScripts: parsed });
    } catch (e) { setError("Script generation failed."); } 
    finally { setLoading(false); }
  };

  const handleGenerateVeo = async (script: any) => {
    // @ts-ignore
    if (window.aistudio && !await window.aistudio.hasSelectedApiKey()) {
        try { 
            // @ts-ignore
            await window.aistudio.openSelectKey(); 
        } catch (e) { setError("API Key selection failed."); return; }
    }
    setLoading(true);
    try {
      const prompt = `Cinematic product video. ${script.visual_description}. High quality, professional lighting.`;
      const url = await generateVeoVideo(prompt);
      if (url) {
        onAddAsset({ id: Date.now().toString(), type: 'video', content: url, title: `Veo Video: ${script.title}`, createdAt: Date.now() });
      }
    } catch (e) { setError("Video generation failed. Paid key required."); } 
    finally { setLoading(false); }
  };

  const handleAutoPrompt = async (type: 'poster' | 'mockup') => {
      if (!analysisResult) { setError("Analyze product first."); return; }
      setLoading(true);
      try {
          const prompt = await generateAutoPrompt(type, JSON.stringify(analysisResult));
          if (type === 'poster') onUpdateWorkspace(project.id, { posterPrompt: prompt });
          else onUpdateWorkspace(project.id, { mockupPrompt: prompt });
      } catch(e) { setError("Auto-prompt failed."); }
      finally { setLoading(false); }
  };

  const handleGeneratePosters = async () => {
     if (!project.productImage) return;
     setLoading(true);
     try {
         const currentPosters = generatedPosters || [];
         const newPosters = [];
         // Generate 2 posters as requested
         for (let i = 0; i < 2; i++) {
             const result = await generateAdPoster(getCleanBase64(project.productImage), posterPrompt || "Professional advertising poster, high contrast, studio lighting.");
             if (result) newPosters.push(result);
         }
         
         const allPosters = [...newPosters, ...currentPosters];
         onUpdateWorkspace(project.id, { generatedPosters: allPosters });
         
         // Save first one to assets automatically
         if(newPosters[0]) {
             onAddAsset({ id: Date.now().toString(), type: 'image', content: newPosters[0], title: 'Ad Poster', createdAt: Date.now() });
         }
     } catch(e) { 
         console.error(e);
         setError("Poster generation failed. Try simplifying the prompt."); 
    }
     finally { setLoading(false); }
  };

  const handleMockup = async () => {
      if (!project.productImage) return;
      setLoading(true);
      try {
          const res = await generateMockup(getCleanBase64(project.productImage), null, mockupPrompt || "professional product photography");
          if (res) {
              onUpdateWorkspace(project.id, { generatedMockup: res });
              onAddAsset({ id: Date.now().toString(), type: 'image', content: res, title: 'Product Mockup', createdAt: Date.now() });
          } else {
              throw new Error("No image");
          }
      } catch(e) { setError("Mockup failed. Try again."); }
      finally { setLoading(false); }
  };

  const handleEditImage = async () => {
      if (!editingImage || !editPrompt) return;
      setLoading(true);
      setIsEditModalOpen(false);
      try {
          const res = await editImage(getCleanBase64(editingImage), editPrompt);
          if (res) {
              // Add to assets
              onAddAsset({ id: Date.now().toString(), type: 'image', content: res, title: `Edited Image: ${editPrompt}`, createdAt: Date.now() });
              alert("Image Edited and Saved to Assets!");
          } else {
              setError("Edit failed to return image.");
          }
      } catch(e) { setError("Edit failed."); }
      finally { setLoading(false); }
  }

  const handleCopywriting = async () => {
    if (!analysisResult) { setError("Analyze product first."); return; }
    setLoading(true);
    try {
        const res = await generateCopywriting(copyType, JSON.stringify(analysisResult));
        // Update the map for the specific type
        const newMap = { ...currentCopyMap, [copyType]: res };
        onUpdateWorkspace(project.id, { copyOutputs: newMap });
        
        onAddAsset({ id: Date.now().toString(), type: 'text', content: res, title: `Copy: ${copyType}`, createdAt: Date.now() });
    } catch(e) { setError("Copywriting failed"); }
    finally { setLoading(false); }
  };

  const handleLandingPage = async () => {
    if (!analysisResult) { setError("Analyze product first."); return; }
    setLoading(true);
    try {
        const code = await generateLandingPage(JSON.stringify(analysisResult));
        const finalCode = code.replace("PRODUCT_IMAGE_PLACEHOLDER", project.productImage || "");
        onUpdateWorkspace(project.id, { landingPageCode: finalCode });
        onAddAsset({ id: Date.now().toString(), type: 'html', content: finalCode, title: 'Landing Page HTML', createdAt: Date.now() });
    } catch(e) { setError("Landing page generation failed."); }
    finally { setLoading(false); }
  };

  const updateLpCode = (newCode: string) => {
      onUpdateWorkspace(project.id, { landingPageCode: newCode });
  };

  const downloadHtml = () => {
      if(!landingPageCode) return;
      const blob = new Blob([landingPageCode], {type: 'text/html'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${project.name.replace(/\s+/g,'_')}_landing.html`;
      link.click();
  };

  const openEditModal = (img: string) => {
      setEditingImage(img);
      setEditPrompt('');
      setIsEditModalOpen(true);
  };

  // --- Views ---

  const renderEmptyState = (icon: React.ReactNode, title: string, desc: string) => (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-4 text-slate-400">
          <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-full mb-2 opacity-50">
              {React.cloneElement(icon as any, { size: 48 })}
          </div>
          <h3 className="text-xl font-bold text-slate-600 dark:text-slate-300">{title}</h3>
          <p className="max-w-md">{desc}</p>
      </div>
  );

  if (!project.productImage) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-6 relative animate-fadeIn">
        <button 
            onClick={onCloseProject} 
            className="absolute top-0 right-0 p-3 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors flex items-center gap-2"
        >
            <X size={24}/> <span className="font-bold">Close Project</span>
        </button>
        <div className="text-center space-y-2">
            <h2 className="text-4xl font-bold">Setup {project.name}</h2>
            <p className="text-gray-500 text-lg">Upload a product image to begin the magic.</p>
        </div>
        <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-[500px] h-80 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all hover:border-blue-500 group"
        >
            <div className={`p-6 rounded-full bg-blue-50 dark:bg-slate-900 group-hover:scale-110 transition-transform mb-6`}>
                 <Upload size={48} className="text-blue-500" />
            </div>
            <span className="text-slate-600 dark:text-slate-300 font-bold text-lg">Click to upload product image</span>
            <span className="text-slate-400 text-sm mt-2">Supports JPG, PNG</span>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-full gap-6">
      
      {/* Header Mobile / Tablet */}
      <div className="md:hidden flex justify-between items-center mb-4">
           <h2 className="font-bold">{project.name}</h2>
           <button onClick={onCloseProject}><X/></button>
      </div>

      {/* Left: Feature Nav */}
      <div className="w-full md:w-80 flex flex-col gap-4 shrink-0 h-full">
         <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 relative group">
            <img src={project.productImage} alt="Product" className="w-full h-48 object-cover rounded-2xl shadow-md" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-3xl">
                <button onClick={() => fileInputRef.current?.click()} className="text-white text-sm font-bold border border-white px-4 py-2 rounded-full hover:bg-white hover:text-black transition-colors">Change Image</button>
            </div>
            <div className="mt-5">
                <h3 className="font-bold text-lg truncate">{project.name}</h3>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">Project Active</p>
            </div>
         </div>

         <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden p-3 space-y-1 flex-1">
            {STUDIO_FEATURES.map(f => (
                <button
                    key={f.id}
                    onClick={() => setActiveFeature(f.id)}
                    className={`flex items-center w-full p-4 rounded-2xl text-sm font-medium transition-all duration-200
                        ${activeFeature === f.id 
                            ? `${accentBgClass} bg-opacity-10 ${accentColorClass} translate-x-1 shadow-sm` 
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                >
                    <span className="mr-3">{f.icon}</span>
                    {f.label}
                </button>
            ))}
         </div>

         {/* Close Project Button at Bottom */}
         <button 
            onClick={onCloseProject} 
            className="w-full p-4 rounded-3xl bg-red-50 dark:bg-red-900/10 text-red-500 font-bold hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors flex items-center justify-center gap-2 border border-red-100 dark:border-red-900/20"
         >
             <X size={18}/> Close Project
         </button>
      </div>

      {/* Right: Feature Content */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 p-8 overflow-y-auto min-h-0 relative">
        
        {loading && (
            <div className="absolute inset-0 bg-white/90 dark:bg-slate-800/90 z-50 flex flex-col items-center justify-center backdrop-blur-sm rounded-3xl">
                <div className="relative">
                    <div className={`w-16 h-16 rounded-full border-4 border-slate-200 dark:border-slate-700 border-t-${theme.accent}-500 animate-spin`}></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Sparkles size={20} className={accentColorClass} />
                    </div>
                </div>
                <p className="animate-pulse font-medium text-lg mt-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400">Gemini is thinking...</p>
            </div>
        )}

        {/* FEATURE 1: ANALYSIS */}
        {activeFeature === StudioFeature.PRODUCT_ANALYSIS && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-6">
                    <div>
                        <h2 className="text-3xl font-bold mb-2">Product Analysis</h2>
                        <p className="text-slate-500">Deep dive into your product's potential.</p>
                    </div>
                    <button onClick={handleAnalyze} className={`px-6 py-3 ${accentBgClass} text-white rounded-xl font-bold shadow-lg hover:shadow-xl flex items-center gap-2 ${btnAnimation}`}>
                        <Wand2 size={18} /> Analyze with Gemini
                    </button>
                </div>
                {analysisResult ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                            <h3 className="font-bold text-xl mb-4 text-blue-600 flex items-center gap-2"><FileText size={20}/> Overview</h3>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysisResult.overview}</p>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                            <h3 className="font-bold text-xl mb-4 text-purple-600 flex items-center gap-2"><CheckCircle size={20}/> Target Customer</h3>
                            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysisResult.targetCustomer}</p>
                        </div>
                        <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                            <h3 className="font-bold text-xl mb-4 text-emerald-600 flex items-center gap-2"><Sparkles size={20}/> Marketing Hooks</h3>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {analysisResult.marketingHooks.map((hook: string, i: number) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold text-xs">{i+1}</div>
                                        {hook}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ) : renderEmptyState(<Wand2 />, "No Analysis Yet", "Click the analyze button to let Gemini breakdown your product features, target audience, and marketing angles.")}
            </div>
        )}

        {/* FEATURE 2: VIDEO ADS */}
        {activeFeature === StudioFeature.VIDEO_ADS && (
            <div className="space-y-8 animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-6">
                    <div>
                        <h2 className="text-3xl font-bold mb-2">Video Ads (Veo 3.1)</h2>
                        <p className="text-slate-500">Generate script to screen video content.</p>
                    </div>
                    <button onClick={handleGenerateScripts} className={`px-6 py-3 ${accentBgClass} text-white rounded-xl font-bold shadow-lg hover:shadow-xl ${btnAnimation}`}>Generate Scripts</button>
                </div>
                
                {videoScripts ? (
                     <div className="space-y-6">
                        {videoScripts.map((script, idx) => (
                            <div key={idx} className="border border-slate-200 dark:border-slate-700 p-6 rounded-3xl hover:border-blue-500 transition-colors bg-slate-50 dark:bg-slate-900/50">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-xl">{script.title}</h3>
                                        <p className="text-sm text-slate-500 mt-1 font-medium bg-white dark:bg-slate-800 inline-block px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700">🪝 {script.hook}</p>
                                    </div>
                                    <button onClick={() => handleGenerateVeo(script)} className={`flex items-center gap-2 bg-pink-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md ${btnAnimation}`}>
                                        <Video size={16} /> Generate Video
                                    </button>
                                </div>
                                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {script.visual_description}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : renderEmptyState(<Video />, "No Scripts Generated", "Generate professional ad scripts first, then turn them into high-quality videos using Veo.")}
            </div>
        )}

        {/* FEATURE 3: POSTERS */}
        {activeFeature === StudioFeature.AD_POSTERS && (
            <div className="space-y-8 animate-fadeIn">
                <div className="border-b border-slate-100 dark:border-slate-700 pb-6">
                    <h2 className="text-3xl font-bold mb-2">Ad Posters</h2>
                    <p className="text-slate-500 mb-6">Create high-conversion static assets.</p>
                    
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <input 
                                type="text" 
                                value={posterPrompt || ''}
                                onChange={(e) => onUpdateWorkspace(project.id, { posterPrompt: e.target.value })}
                                placeholder="Describe your poster (e.g. minimalist, luxury dark theme)..."
                                className="w-full p-4 pr-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                            />
                            <button 
                                onClick={() => handleAutoPrompt('poster')}
                                className="absolute right-3 top-3 p-1.5 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                                title="Auto-Generate Prompt"
                            >
                                <Sparkles size={20} />
                            </button>
                        </div>
                        <button onClick={handleGeneratePosters} className={`px-8 py-3 ${accentBgClass} text-white rounded-xl font-bold shadow-lg hover:shadow-xl whitespace-nowrap ${btnAnimation}`}>
                            Generate (2x)
                        </button>
                    </div>
                </div>

                {generatedPosters && generatedPosters.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {generatedPosters.map((src, i) => (
                            <div key={i} className="group relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg hover:shadow-2xl transition-all duration-300">
                                <img src={src} className="w-full h-auto" alt={`Poster ${i}`} />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
                                    <div className="flex gap-4">
                                        <a href={src} download={`poster-${i}.png`} className="p-4 bg-white text-black rounded-full shadow-lg hover:scale-110 transition-transform"><Download size={24}/></a>
                                        <button onClick={() => openEditModal(src)} className="p-4 bg-blue-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform"><Edit size={24}/></button>
                                    </div>
                                    <span className="text-white font-bold tracking-wide">Edit / Download</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : renderEmptyState(<ImageIcon />, "No Posters Yet", "Describe the vibe you want and let Gemini generate professional advertising posters for you.")}
            </div>
        )}

        {/* FEATURE 4: COPYWRITING */}
        {activeFeature === StudioFeature.COPYWRITING && (
             <div className="space-y-8 animate-fadeIn">
                <div>
                    <h2 className="text-3xl font-bold mb-6">AI Copywriter</h2>
                    <div className="flex flex-wrap gap-3">
                        {['Product Description', 'Facebook Ad', 'SEO Keywords', 'Email Campaign', 'Brand Story'].map(type => (
                            <button 
                                key={type} 
                                onClick={() => setCopyType(type)} 
                                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all border
                                    ${copyType === type 
                                    ? `${accentBgClass} text-white border-transparent shadow-md transform scale-105` 
                                    : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200">{copyType}</h3>
                    <button 
                        onClick={handleCopywriting} 
                        className={`px-6 py-2 bg-slate-800 dark:bg-slate-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-slate-700 ${btnAnimation}`}
                    >
                        {currentCopyMap[copyType] ? <RefreshCw size={16}/> : <PenTool size={16}/>}
                        {currentCopyMap[copyType] ? 'Regenerate' : 'Generate Copy'}
                    </button>
                </div>

                {currentCopyMap[copyType] ? (
                    <div className="p-8 bg-slate-50 dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 prose dark:prose-invert max-w-none shadow-inner">
                        <div dangerouslySetInnerHTML={{ __html: currentCopyMap[copyType] }} />
                    </div>
                ) : renderEmptyState(<PenTool />, "Ready to Write", `Click Generate to create a world-class ${copyType}.`)}
             </div>
        )}

        {/* FEATURE 5: MOCKUP */}
        {activeFeature === StudioFeature.MOCKUP_GENERATOR && (
            <div className="space-y-8 animate-fadeIn">
                <div className="border-b border-slate-100 dark:border-slate-700 pb-6">
                    <h2 className="text-3xl font-bold mb-2">Mockup Generator</h2>
                    <p className="text-slate-500 mb-6">Place your product in real-world scenarios.</p>
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <input 
                                type="text" 
                                value={mockupPrompt || ''} 
                                onChange={(e) => onUpdateWorkspace(project.id, { mockupPrompt: e.target.value })}
                                placeholder="Describe the scene (e.g., in a modern office, held by a model)" 
                                className="w-full p-4 pr-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                            />
                            <button 
                                onClick={() => handleAutoPrompt('mockup')}
                                className="absolute right-3 top-3 p-1.5 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                            >
                                <Sparkles size={20} />
                            </button>
                        </div>
                        <button onClick={handleMockup} className={`px-8 py-3 ${accentBgClass} text-white rounded-xl font-bold shadow-lg hover:shadow-xl ${btnAnimation}`}>Generate</button>
                    </div>
                </div>
                {generatedMockup ? (
                     <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 group shadow-lg max-w-2xl mx-auto hover:shadow-2xl transition-all duration-300">
                        <img src={generatedMockup} className="w-full h-auto" alt="Mockup" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                             <a href={generatedMockup} download="mockup.png" className="p-4 bg-white text-black rounded-full shadow-lg hover:scale-110 transition-transform"><Download size={24}/></a>
                             <button onClick={() => openEditModal(generatedMockup)} className="p-4 bg-blue-600 text-white rounded-full shadow-lg hover:scale-110 transition-transform"><Edit size={24}/></button>
                        </div>
                    </div>
                ) : renderEmptyState(<Box />, "No Mockup", "Visualize your product in any environment. Describe it and generate.")}
            </div>
        )}

        {/* FEATURE 6: LANDING PAGE */}
        {activeFeature === StudioFeature.LANDING_PAGE && (
            <div className="space-y-6 h-full flex flex-col animate-fadeIn">
                <div className="flex justify-between items-center shrink-0 border-b border-slate-100 dark:border-slate-700 pb-6">
                    <div>
                        <h2 className="text-3xl font-bold mb-2">Landing Page Generator</h2>
                        <p className="text-slate-500">One-click conversion focused landing pages.</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={handleLandingPage} className={`px-6 py-3 ${accentBgClass} text-white rounded-xl font-bold shadow-lg hover:shadow-xl flex items-center gap-2 ${btnAnimation}`}>
                            <Code size={18}/> Generate Code
                        </button>
                        {landingPageCode && (
                            <>
                                <button onClick={downloadHtml} className={`px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl font-bold shadow hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center gap-2 ${btnAnimation}`}>
                                    <Download size={18}/> Export HTML
                                </button>
                                <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
                                    <button 
                                        onClick={() => setLpViewMode('preview')} 
                                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${lpViewMode === 'preview' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-500'}`}
                                    >
                                        Preview
                                    </button>
                                    <button 
                                        onClick={() => setLpViewMode('code')} 
                                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${lpViewMode === 'code' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-500'}`}
                                    >
                                        Code
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                {landingPageCode ? (
                    <div className="flex-1 border border-slate-300 dark:border-slate-700 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col">
                        {lpViewMode === 'preview' ? (
                             <iframe srcDoc={landingPageCode} title="preview" className="w-full h-full" />
                        ) : (
                             <textarea 
                                className="w-full h-full bg-slate-900 text-green-400 font-mono p-6 text-sm outline-none resize-none"
                                value={landingPageCode}
                                onChange={(e) => updateLpCode(e.target.value)}
                             />
                        )}
                    </div>
                ) : renderEmptyState(<LayoutTemplate />, "No Landing Page", "Create a responsive, high-converting HTML landing page for your product in seconds.")}
            </div>
        )}

        {/* Edit Modal */}
        {isEditModalOpen && (
            <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4 backdrop-blur-md">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl w-full max-w-lg shadow-2xl space-y-6">
                    <h3 className="text-2xl font-bold">Edit Image</h3>
                    <div className="rounded-xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 relative">
                        <img src={editingImage!} alt="To Edit" className="w-full h-48 object-cover opacity-70" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <Edit className="text-white drop-shadow-lg" size={48} />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2 block">Instruction</label>
                        <input 
                            type="text" 
                            value={editPrompt} 
                            onChange={(e) => setEditPrompt(e.target.value)}
                            placeholder="e.g. Change background to a luxury living room"
                            className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                            autoFocus
                        />
                    </div>
                    <div className="flex gap-4 pt-2">
                        <button onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                        <button onClick={handleEditImage} className={`flex-1 py-3.5 rounded-xl text-white font-bold shadow-lg ${accentBgClass} hover:opacity-90`}>Apply Edit</button>
                    </div>
                </div>
            </div>
        )}

        {error && (
            <div className="absolute bottom-6 right-6 bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-2xl animate-bounce z-50">
                <AlertCircle size={24} />
                <span className="font-medium">{error}</span>
                <button onClick={() => setError(null)} className="ml-2 font-bold p-1 hover:bg-red-200 rounded-full"><X size={16}/></button>
            </div>
        )}
      </div>

      <style>{`
        .animate-fadeIn {
            animation: fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); scale: 0.98; }
            to { opacity: 1; transform: translateY(0); scale: 1; }
        }
      `}</style>
    </div>
  );
};

export default ProjectStudio;
