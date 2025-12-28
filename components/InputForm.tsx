import React, { useState } from 'react';
import { Search, Sparkles, Database } from 'lucide-react';
import { SearchPlatform, PLATFORM_CONFIG } from '../types';

interface InputFormProps {
  onGenerate: (topic: string, platform: SearchPlatform) => void;
  isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ onGenerate, isLoading }) => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<SearchPlatform>('scopus');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic, platform);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-10">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-1 bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600"></div>
        <div className="p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Search className="w-6 h-6 text-primary-600" />
            研究方向输入
          </h2>
          <p className="text-gray-500 mb-6 text-sm">
            请输入您的完整研究主题，系统将为您生成符合目标平台语法的结构化分层检索策略。
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Platform Selector */}
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
               <div className="relative flex-1">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                  目标检索平台
                </label>
                <div className="relative">
                  <Database className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as SearchPlatform)}
                    disabled={isLoading}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none text-gray-700 font-medium transition-all hover:bg-white"
                  >
                    {Object.entries(PLATFORM_CONFIG).map(([key, config]) => (
                      <option key={key} value={key}>
                        {config.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 ml-1">
                研究主题
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="例如：深度学习在阿尔茨海默病早期诊断中的应用研究..."
                className="w-full h-32 p-4 text-lg border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none bg-gray-50 focus:bg-white text-gray-700"
                disabled={isLoading}
              />
            </div>
            
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={!topic.trim() || isLoading}
                className={`
                  flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white transition-all transform shadow-lg
                  ${!topic.trim() || isLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-primary-600 hover:bg-primary-700 hover:scale-[1.02] active:scale-[0.98] shadow-primary-500/30'
                  }
                `}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在分析...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    生成检索策略
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};