
import React, { useState, useEffect } from 'react';
import { AppWindow, Project, Asset, Campaign, ThemeConfig } from './types';
import { NAV_ITEMS } from './constants';
import ProjectStudio from './components/ProjectStudio';
import MarketResearcher from './components/MarketResearcher';
import AssetLibrary from './components/AssetLibrary';
import CampaignManager from './components/CampaignManager';
import Settings from './components/Settings';
import { Menu, X, PlusCircle, Layout, ArrowRight, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeWindow, setActiveWindow] = useState<AppWindow>(AppWindow.PROJECT_STUDIO);
  const [theme, setTheme] = useState<ThemeConfig>({ mode: 'dark', accent: 'aurora' });
  
  // Initialize projects as empty array - NO DEFAULT PROJECT
  const [projects, setProjects] = useState<Project[]>([]);
  
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  // Theme application
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme.mode === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme.mode]);

  // Project Actions
  const addAssetToProject = (projectId: string, asset: Asset) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) return { ...p, assets: [asset, ...p.assets] };
      return p;
    }));
  };

  const updateProjectImage = (projectId: string, base64: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) return { ...p, productImage: base64 };
      return p;
    }));
  };

  const updateProjectWorkspace = (projectId: string, updates: Partial<Project['workspace']>) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) return { ...p, workspace: { ...p.workspace, ...updates } };
      return p;
    }));
  };

  const createNewProject = () => {
    if (!newProjectName.trim()) return;
    const newProject: Project = {
        id: Date.now().toString(),
        name: newProjectName,
        createdAt: Date.now(),
        productImage: null,
        assets: [],
        workspace: {
            copyOutputs: {}
        }
    };
    setProjects([...projects, newProject]);
    setCurrentProjectId(newProject.id);
    setActiveWindow(AppWindow.PROJECT_STUDIO);
    setNewProjectName("");
  };

  const currentProject = projects.find(p => p.id === currentProjectId);

  // Helper to get accent classes
  const getAccentColor = (type: 'text' | 'bg' | 'border' | 'from') => {
    const map: Record<string, string> = {
        aurora: type === 'text' ? 'text-emerald-500' : type === 'bg' ? 'bg-emerald-50 dark:bg-emerald-900/20' : type === 'from' ? 'from-emerald-400' : 'border-emerald-500',
        blue: type === 'text' ? 'text-blue-500' : type === 'bg' ? 'bg-blue-50 dark:bg-blue-900/20' : type === 'from' ? 'from-blue-500' : 'border-blue-500',
        purple: type === 'text' ? 'text-purple-500' : type === 'bg' ? 'bg-purple-50 dark:bg-purple-900/20' : type === 'from' ? 'from-purple-500' : 'border-purple-500',
        emerald: type === 'text' ? 'text-green-500' : type === 'bg' ? 'bg-green-50 dark:bg-green-900/20' : type === 'from' ? 'from-green-500' : 'border-green-500',
    };
    return map[theme.accent];
  };

  const getGradient = () => {
    switch(theme.accent) {
      case 'blue': return 'from-blue-500 to-cyan-500';
      case 'purple': return 'from-purple-500 to-pink-500';
      case 'emerald': return 'from-emerald-500 to-green-500';
      case 'aurora': default: return 'from-green-400 via-blue-500 to-purple-600';
    }
  };

  const btnAnimation = "transform transition-all duration-200 hover:scale-105 active:scale-95";

  // Welcome Screen
  if (showWelcome) {
    return (
        <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center text-white overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-full bg-gradient-to-br ${getGradient()} opacity-10 animate-pulse`}></div>
            <div className="relative z-10 text-center space-y-8 p-6">
                <div className="inline-block p-4 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 mb-4 shadow-2xl animate-bounce">
                    <Sparkles size={48} className="text-yellow-300" />
                </div>
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400 drop-shadow-lg">
                    AdVance
                </h1>
                <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    The Next-Gen AI Marketing Suite. <br/>
                    <span className="text-emerald-400 font-semibold">Gemini Powered.</span> Limitless Creativity.
                </p>
                <button 
                    onClick={() => setShowWelcome(false)}
                    className={`group relative px-10 py-5 bg-white text-slate-900 rounded-full font-bold text-xl shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-10px_rgba(255,255,255,0.5)] transition-all duration-300 ${btnAnimation}`}
                >
                    <span className="flex items-center gap-3">
                        Get Started <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </span>
                </button>
            </div>
        </div>
    );
  }

  const renderContent = () => {
    switch (activeWindow) {
      case AppWindow.PROJECT_STUDIO:
        if (!currentProject) {
            return (
                <div className="h-full flex flex-col items-center justify-center space-y-8 animate-fadeIn">
                    <div className="text-center space-y-4">
                        <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-700 to-slate-900 dark:from-white dark:to-slate-400">
                            Project Studio
                        </h2>
                        <p className="text-slate-500 max-w-md mx-auto text-lg">Create a new project to unleash the power of Gemini AI.</p>
                    </div>
                    
                    <div className="w-full max-w-md bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 flex flex-col gap-4">
                         <div>
                             <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2 block">New Project Name</label>
                             <input 
                                type="text"
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                                placeholder="e.g. Nike Air Launch"
                                className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 transition-shadow"
                                onKeyDown={(e) => e.key === 'Enter' && createNewProject()}
                            />
                         </div>
                         
                         <button 
                            onClick={createNewProject} 
                            disabled={!newProjectName.trim()}
                            className={`w-full py-4 rounded-xl text-white font-bold shadow-lg bg-gradient-to-r ${getGradient()} ${btnAnimation} flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100`}
                         >
                            <PlusCircle size={24} /> Create Project
                         </button>
                    </div>

                    {projects.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl w-full">
                            {projects.map(p => (
                                <button 
                                    key={p.id} 
                                    onClick={() => setCurrentProjectId(p.id)}
                                    className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-colors text-left shadow-sm"
                                >
                                    <div className="font-bold truncate">{p.name}</div>
                                    <div className="text-xs text-slate-400">Open Project</div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        return (
          <ProjectStudio 
            project={currentProject} 
            theme={theme}
            onUpdateImage={updateProjectImage}
            onUpdateWorkspace={updateProjectWorkspace}
            onAddAsset={(asset) => addAssetToProject(currentProject.id, asset)}
            onCloseProject={() => setCurrentProjectId(null)}
          />
        );
      case AppWindow.MARKET_RESEARCHER:
        return <MarketResearcher theme={theme} />;
      case AppWindow.DATA_ASSETS:
        return <AssetLibrary projects={projects} theme={theme} />;
      case AppWindow.AD_CAMPAIGN:
        return <CampaignManager projects={projects} campaigns={campaigns} setCampaigns={setCampaigns} theme={theme} />;
      case AppWindow.SETTINGS:
        return <Settings theme={theme} setTheme={setTheme} />;
      default:
        return null;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden bg-gray-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans`}>
      
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-80 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
        bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-8">
          <h1 className={`text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r ${getGradient()} tracking-tighter`}>
            AdVance
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 tracking-[0.2em] uppercase font-bold">AI Marketing Suite</p>
        </div>

        <nav className="flex-1 px-6 space-y-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
             const isActive = activeWindow === item.id;
             return (
                <button
                key={item.id}
                onClick={() => {
                    setActiveWindow(item.id);
                    setIsSidebarOpen(false);
                }}
                className={`flex items-center w-full px-5 py-5 rounded-2xl transition-all duration-300 group
                    ${isActive 
                    ? `${getAccentColor('bg')} ${getAccentColor('text')} font-bold shadow-md translate-x-2` 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:translate-x-1'
                    }`}
                >
                <span className={`mr-4 ${isActive ? 'scale-125' : 'group-hover:scale-110'} transition-transform duration-300`}>
                    {React.cloneElement(item.icon as any, { size: 24 })}
                </span>
                <span className="text-lg">{item.label}</span>
                </button>
             )
          })}
        </nav>

        {currentProject && (
            <div className="p-6 border-t border-slate-200 dark:border-slate-800">
            <div className={`bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl flex items-center gap-4 border ${getAccentColor('border')} border-opacity-30 shadow-sm`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold bg-gradient-to-br ${getGradient()}`}>
                    {currentProject.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{currentProject.name}</p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <p className="text-xs text-slate-500 truncate">Active Project</p>
                </div>
                </div>
            </div>
            </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
         <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getGradient()}`}></div>
         <button 
            className="md:hidden absolute top-4 left-4 z-50 p-3 bg-slate-800 rounded-xl text-white shadow-xl"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
         >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
         </button>

         <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth no-scrollbar">
            {renderContent()}
         </div>
      </main>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none; 
        }
      `}</style>
    </div>
  );
};

export default App;
