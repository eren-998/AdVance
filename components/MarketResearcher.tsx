import React, { useState } from 'react';
import { conductMarketResearch } from '../services/geminiService';
import { Search, Globe, TrendingUp, Users } from 'lucide-react';

const MarketResearcher: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ text: string, sources: any[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
        const data = await conductMarketResearch(query);
        setResult(data);
    } catch (e) {
        console.error(e);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-4 pt-10">
        <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">Market Intelligence</h2>
        <p className="text-slate-500">Powered by Gemini & Google Search Grounding</p>
      </div>

      <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
        <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="E.g., Sustainable running shoes market trends 2024"
            className="w-full p-4 pl-12 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 outline-none shadow-xl"
        />
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
        <button type="submit" disabled={loading} className="absolute right-2 top-2 bottom-2 px-6 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors disabled:opacity-50">
            {loading ? 'Analyzing...' : 'Research'}
        </button>
      </form>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="prose dark:prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ 
                        __html: result.text
                        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-600 dark:text-blue-400">$1</strong>')
                        .replace(/\* /g, '• ') 
                        .split('\n').map(line => `<p class="mb-2">${line}</p>`).join('')
                    }} />
                </div>
            </div>

            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                    <h3 className="font-bold flex items-center gap-2 mb-4 text-slate-700 dark:text-slate-200">
                        <Globe size={18} /> Sources
                    </h3>
                    <ul className="space-y-3">
                        {result.sources.map((chunk: any, i: number) => (
                            chunk.web ? (
                                <li key={i} className="text-sm">
                                    <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="block p-3 rounded-lg bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                        <div className="font-medium text-blue-600 truncate">{chunk.web.title}</div>
                                        <div className="text-xs text-slate-500 truncate mt-1">{chunk.web.uri}</div>
                                    </a>
                                </li>
                            ) : null
                        ))}
                    </ul>
                </div>
                
                {/* Dummy Stats for visual flare (since Gemini text result is unstructured text usually) */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg">
                    <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp size={18} /> Quick Insight</h3>
                    <div className="text-3xl font-bold mb-1">+145%</div>
                    <div className="text-white/80 text-sm">YoY Category Growth</div>
                    <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-2">
                         <Users size={16} /> <span>High Competition</span>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default MarketResearcher;