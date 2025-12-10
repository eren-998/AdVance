import React from 'react';
import { ThemeConfig } from '../types';
import { Moon, Sun, Monitor, Palette } from 'lucide-react';

interface SettingsProps {
  theme: ThemeConfig;
  setTheme: (t: ThemeConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ theme, setTheme }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
        <h2 className="text-3xl font-bold">Settings</h2>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                <Monitor size={20} /> Appearance
            </h3>

            <div className="space-y-6">
                <div>
                    <label className="text-sm font-medium text-slate-500 mb-3 block">Theme Mode</label>
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setTheme({ ...theme, mode: 'light' })}
                            className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${theme.mode === 'light' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600' : 'border-slate-200 dark:border-slate-700'}`}
                        >
                            <Sun size={24} />
                            <span className="font-medium">Light</span>
                        </button>
                        <button 
                            onClick={() => setTheme({ ...theme, mode: 'dark' })}
                            className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${theme.mode === 'dark' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600' : 'border-slate-200 dark:border-slate-700'}`}
                        >
                            <Moon size={24} />
                            <span className="font-medium">Dark</span>
                        </button>
                    </div>
                </div>

                <div>
                    <label className="text-sm font-medium text-slate-500 mb-3 block">Accent Color</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                         {['aurora', 'blue', 'purple', 'emerald'].map((accent) => (
                             <button
                                key={accent}
                                onClick={() => setTheme({ ...theme, accent: accent as any })}
                                className={`h-16 rounded-xl border-2 relative overflow-hidden ${theme.accent === accent ? 'border-white ring-2 ring-blue-500' : 'border-transparent'}`}
                             >
                                <div className={`absolute inset-0 bg-gradient-to-r 
                                    ${accent === 'aurora' ? 'from-green-400 via-blue-500 to-purple-600' : ''}
                                    ${accent === 'blue' ? 'from-blue-500 to-cyan-500' : ''}
                                    ${accent === 'purple' ? 'from-purple-500 to-pink-500' : ''}
                                    ${accent === 'emerald' ? 'from-emerald-500 to-green-500' : ''}
                                `}></div>
                                <span className="relative z-10 text-white font-bold text-shadow capitalize">{accent}</span>
                             </button>
                         ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Settings;