
import React, { useState } from 'react';
import { Project, Asset, ThemeConfig } from '../types';
import { FileText, Image as ImageIcon, Video, Code, Download, X, Eye, CheckCircle, Sparkles } from 'lucide-react';

interface AssetLibraryProps {
  projects: Project[];
  theme: ThemeConfig;
}

const AssetLibrary: React.FC<AssetLibraryProps> = ({ projects, theme }) => {
  const [selectedProject, setSelectedProject] = useState<string>(projects[0]?.id || '');
  const [viewAsset, setViewAsset] = useState<Asset | null>(null);

  const currentProject = projects.find(p => p.id === selectedProject);
  const accentTextClass = theme.accent === 'aurora' ? 'text-emerald-500' : `text-${theme.accent}-500`;
  const btnAnimation = "transform transition-all duration-200 hover:scale-105 active:scale-95";

  const getIcon = (type: string) => {
    switch(type) {
        case 'image': return <ImageIcon size={32} className="text-purple-500"/>;
        case 'video': return <Video size={32} className="text-pink-500"/>;
        case 'html': return <Code size={32} className="text-orange-500"/>;
        default: return <FileText size={32} className="text-blue-500"/>;
    }
  };

  const handleAction = (asset: Asset) => {
    if (asset.type === 'text') {
        setViewAsset(asset);
    } else {
        handleDownload(asset);
    }
  };

  const handleDownload = (asset: Asset) => {
    const link = document.createElement('a');
    if (asset.type === 'html') {
         const blob = new Blob([asset.content], {type: 'text/html'});
         link.href = URL.createObjectURL(blob);
         link.download = `${asset.title.replace(/\s+/g, '_')}.html`;
    } else if (asset.type === 'image') {
        link.href = asset.content;
        link.download = `${asset.title.replace(/\s+/g, '_')}.png`;
    } else if (asset.type === 'video') {
         // Direct link
         window.open(asset.content, '_blank');
         return;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to render parsed JSON content
  const renderJsonContent = (content: string) => {
      try {
          const parsed = JSON.parse(content);
          // Check if it's the specific Analysis structure
          if (parsed.overview && parsed.marketingHooks) {
              return (
                  <div className="space-y-6">
                       <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <h4 className="font-bold text-lg text-blue-600 mb-2">Overview</h4>
                            <p>{parsed.overview}</p>
                       </div>
                       <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <h4 className="font-bold text-lg text-purple-600 mb-2">Target Customer</h4>
                            <p>{parsed.targetCustomer}</p>
                       </div>
                       <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                            <h4 className="font-bold text-lg text-emerald-600 mb-2">Hooks</h4>
                            <ul className="grid grid-cols-1 gap-3">
                                {parsed.marketingHooks.map((h: string, i: number) => (
                                    <li key={i} className="flex gap-2 items-start">
                                        <CheckCircle size={16} className="mt-1 text-emerald-500"/> 
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>
                       </div>
                  </div>
              )
          }
          return <pre className="bg-slate-100 dark:bg-slate-950 p-4 rounded-lg text-sm font-mono overflow-auto">{JSON.stringify(parsed, null, 2)}</pre>;
      } catch (e) {
          // Fallback for HTML or plain text
          return <div dangerouslySetInnerHTML={{ __html: content }} />;
      }
  }

  return (
    <div className="h-full flex flex-col">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Data & Assets</h2>
            <select 
                value={selectedProject} 
                onChange={(e) => setSelectedProject(e.target.value)}
                className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 min-w-[250px] outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            >
                {projects.length === 0 && <option value="">No Projects Available</option>}
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {currentProject?.assets.map(asset => (
                <div key={asset.id} onClick={() => handleAction(asset)} className={`group bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden cursor-pointer flex flex-col h-64 ${btnAnimation}`}>
                    <div className="flex-1 bg-slate-50 dark:bg-slate-900 flex items-center justify-center relative overflow-hidden">
                        {asset.type === 'image' ? (
                            <img src={asset.content} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                        ) : asset.type === 'video' ? (
                            <>
                                <video src={asset.content} className="w-full h-full object-cover opacity-80" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="p-3 bg-white/20 backdrop-blur rounded-full"><Video className="text-white"/></div>
                                </div>
                            </>
                        ) : (
                            getIcon(asset.type)
                        )}
                        
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            {asset.type === 'text' ? <Eye className="text-white" size={32}/> : <Download className="text-white" size={32}/>}
                        </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-800 z-10">
                        <h4 className="font-bold truncate text-sm mb-1 text-slate-700 dark:text-slate-200">{asset.title}</h4>
                        <div className="flex justify-between items-center mt-2">
                            <span className={`text-[10px] uppercase font-bold tracking-wider ${accentTextClass}`}>{asset.type}</span>
                            <span className="text-xs text-slate-400">{new Date(asset.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            ))}
            {(!currentProject || !currentProject?.assets || currentProject.assets.length === 0) && (
                <div className="col-span-full py-32 text-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl">
                    <ImageIcon size={48} className="mx-auto mb-4 opacity-20"/>
                    <p className="text-lg">No assets found for this project.</p>
                </div>
            )}
        </div>

        {/* Text Viewer Modal */}
        {viewAsset && viewAsset.type === 'text' && (
            <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
                <div className="bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[85vh] rounded-3xl shadow-2xl flex flex-col">
                    <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600"><FileText size={20}/></div>
                            <h3 className="text-xl font-bold">{viewAsset.title}</h3>
                        </div>
                        <button onClick={() => setViewAsset(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X/></button>
                    </div>
                    <div className="p-8 overflow-y-auto prose dark:prose-invert max-w-none">
                        {renderJsonContent(viewAsset.content)}
                    </div>
                    <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50 dark:bg-slate-900/50 rounded-b-3xl">
                         <button onClick={() => setViewAsset(null)} className="px-6 py-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl font-bold transition-colors">Close Viewer</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default AssetLibrary;
