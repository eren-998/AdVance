
import React, { useState } from 'react';
import { Project, Campaign, ThemeConfig } from '../types';
import { Plus, Trash2, ChevronDown, Activity, PauseCircle, StopCircle } from 'lucide-react';

interface CampaignManagerProps {
  projects: Project[];
  campaigns: Campaign[];
  setCampaigns: React.Dispatch<React.SetStateAction<Campaign[]>>;
  theme: ThemeConfig;
}

const CampaignManager: React.FC<CampaignManagerProps> = ({ projects, campaigns, setCampaigns, theme }) => {
  const [showModal, setShowModal] = useState(false);
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>({
    platform: 'Instagram',
    status: 'Active',
    budget: 500
  });

  const accentBgClass = theme.accent === 'aurora' ? 'bg-emerald-600' : `bg-${theme.accent}-600`;

  const handleCreate = () => {
    if (!newCampaign.name || !newCampaign.projectId) return;
    const campaign: Campaign = {
        id: Date.now().toString(),
        name: newCampaign.name,
        projectId: newCampaign.projectId,
        platform: newCampaign.platform as any,
        status: newCampaign.status as any,
        budget: newCampaign.budget || 0,
        startDate: newCampaign.startDate || new Date().toISOString().split('T')[0],
        endDate: newCampaign.endDate || new Date().toISOString().split('T')[0],
    };
    setCampaigns([...campaigns, campaign]);
    setShowModal(false);
    setNewCampaign({ platform: 'Instagram', status: 'Active', budget: 500 });
  };

  const deleteCampaign = (id: string) => {
    setCampaigns(campaigns.filter(c => c.id !== id));
  };

  const updateStatus = (id: string, status: Campaign['status']) => {
    setCampaigns(campaigns.map(c => c.id === id ? { ...c, status } : c));
  };

  return (
    <div className="h-full">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold">Campaign Manager</h2>
            <button onClick={() => setShowModal(true)} className={`${accentBgClass} hover:opacity-90 text-white px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all`}>
                <Plus size={20} /> New Campaign
            </button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-visible">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">
                        <th className="p-6 font-semibold">Status</th>
                        <th className="p-6 font-semibold">Campaign Name</th>
                        <th className="p-6 font-semibold">Project Source</th>
                        <th className="p-6 font-semibold">Platform</th>
                        <th className="p-6 font-semibold">Budget</th>
                        <th className="p-6 font-semibold">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {campaigns.map(c => {
                        const project = projects.find(p => p.id === c.projectId);
                        return (
                        <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                            <td className="p-6">
                                <div className="relative group inline-block">
                                    <button className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide border
                                        ${c.status === 'Active' ? 'bg-green-50 text-green-600 border-green-200 dark:bg-green-900/20 dark:border-green-800' : ''}
                                        ${c.status === 'Paused' ? 'bg-yellow-50 text-yellow-600 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800' : ''}
                                        ${c.status === 'Ended' ? 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-600' : ''}
                                    `}>
                                        <span className={`w-2 h-2 rounded-full ${c.status === 'Active' ? 'bg-green-500' : c.status === 'Paused' ? 'bg-yellow-500' : 'bg-slate-400'}`}></span>
                                        {c.status}
                                        <ChevronDown size={12}/>
                                    </button>
                                    <div className="absolute top-full left-0 mt-1 w-32 bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 hidden group-hover:block z-50">
                                        {['Active', 'Paused', 'Ended'].map((s) => (
                                            <button 
                                                key={s} 
                                                onClick={() => updateStatus(c.id, s as any)}
                                                className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 first:rounded-t-lg last:rounded-b-lg"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </td>
                            <td className="p-6 font-semibold text-lg">{c.name}</td>
                            <td className="p-6 text-slate-500 flex items-center gap-2">
                                {project ? (
                                    <>
                                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                            {project.productImage ? <img src={project.productImage} className="w-full h-full object-cover"/> : null}
                                        </div>
                                        {project.name}
                                    </>
                                ) : <span className="text-red-400">Project Deleted</span>}
                            </td>
                            <td className="p-6 font-medium">{c.platform}</td>
                            <td className="p-6 font-mono text-slate-600 dark:text-slate-300">${c.budget.toLocaleString()}</td>
                            <td className="p-6">
                                <button onClick={() => deleteCampaign(c.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                                    <Trash2 size={20} />
                                </button>
                            </td>
                        </tr>
                    )})}
                    {campaigns.length === 0 && (
                        <tr>
                            <td colSpan={6} className="p-16 text-center text-slate-400">
                                <Activity size={48} className="mx-auto mb-4 opacity-20"/>
                                <p>No active campaigns. Launch one linked to your projects!</p>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>

        {/* Modal */}
        {showModal && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-8 shadow-2xl transform transition-all">
                    <h3 className="text-2xl font-bold mb-6">Launch New Campaign</h3>
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-500">Select Source Project</label>
                            <select 
                                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                                onChange={(e) => setNewCampaign({...newCampaign, projectId: e.target.value})}
                                defaultValue=""
                            >
                                <option value="" disabled>Choose a project...</option>
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            {projects.length === 0 && <p className="text-xs text-red-500 mt-1">No projects available. Create one first.</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2 text-slate-500">Campaign Name</label>
                            <input 
                                type="text" 
                                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                                onChange={(e) => setNewCampaign({...newCampaign, name: e.target.value})}
                                placeholder="e.g. Summer Sale 2025"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-slate-500">Budget ($)</label>
                                <input type="number" className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none" defaultValue={500}
                                onChange={(e) => setNewCampaign({...newCampaign, budget: parseInt(e.target.value)})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2 text-slate-500">Platform</label>
                                <select className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent focus:ring-2 focus:ring-blue-500 outline-none"
                                onChange={(e) => setNewCampaign({...newCampaign, platform: e.target.value as any})}
                                >
                                    <option>Instagram</option>
                                    <option>Facebook</option>
                                    <option>TikTok</option>
                                    <option>LinkedIn</option>
                                    <option>Google Ads</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium">Cancel</button>
                            <button onClick={handleCreate} disabled={!newCampaign.projectId} className={`flex-1 py-3 rounded-xl text-white font-medium ${accentBgClass} hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed`}>Launch</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default CampaignManager;
