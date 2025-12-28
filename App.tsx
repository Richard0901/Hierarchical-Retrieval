import React, { useState, useEffect } from 'react';
import { Layers, BookOpen, AlertCircle, History, Settings as SettingsIcon } from 'lucide-react';
import { InputForm } from './components/InputForm';
import { ConceptDisplay } from './components/ConceptDisplay';
import { StrategyCard } from './components/StrategyCard';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SettingsModal } from './components/SettingsModal';
import { generateRetrievalStrategy } from './services/geminiService';
import { GeneratedResult, HistoryItem, AppSettings, SearchPlatform, PLATFORM_CONFIG } from './types';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // State for current platform (default to scopus)
  const [currentPlatform, setCurrentPlatform] = useState<SearchPlatform>('scopus');

  // State for History
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // State for Settings
  const [settings, setSettings] = useState<AppSettings>({
    useCustom: false,
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-3.5-turbo'
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('search_history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
      const storedSettings = localStorage.getItem('app_settings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (e) {
      console.error("Failed to load local storage", e);
    }
  }, []);

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('search_history', JSON.stringify(newHistory));
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('app_settings', JSON.stringify(newSettings));
  };

  const handleGenerate = async (topic: string, platform: SearchPlatform) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setCurrentPlatform(platform); // Update current platform state
    try {
      // Pass settings and platform to service
      const data = await generateRetrievalStrategy(topic, platform, settings);
      setResult(data);

      // Add to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        topic,
        timestamp: Date.now(),
        result: data,
        platform: platform
      };
      const updatedHistory = [newItem, ...history].slice(0, 20); // Keep last 20
      saveHistory(updatedHistory);

    } catch (err: any) {
      const errorMessage = err?.message || "生成策略时遇到问题，请稍后重试。";
      setError(settings.useCustom ? `Custom API Error: ${errorMessage}` : errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setResult(item.result);
    // If history item has a platform, use it, otherwise default to scopus
    if (item.platform) {
      setCurrentPlatform(item.platform);
    } else if (item.result.platform) {
      setCurrentPlatform(item.result.platform);
    } else {
      setCurrentPlatform('scopus');
    }
    
    setIsHistoryOpen(false);
    // Optional: scroll to top or result area
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    saveHistory(newHistory);
  };

  const platformConfig = PLATFORM_CONFIG[currentPlatform];

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary-600 p-2 rounded-lg">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">
              分层检索策略生成器
              {settings.useCustom && (
                <span className="ml-2 text-xs font-normal text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Custom API</span>
              )}
            </h1>
            <h1 className="text-lg font-bold text-gray-900 tracking-tight sm:hidden">
              检索策略生成
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <a 
              href={platformConfig.url}
              target="_blank" 
              rel="noreferrer" 
              className="hidden md:flex text-sm font-medium text-primary-600 hover:text-primary-700 items-center gap-1 mr-4"
              title={`前往 ${platformConfig.name} 高级检索`}
            >
              {platformConfig.name} 高级检索 <BookOpen className="w-4 h-4" />
            </a>

            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors relative"
              title="历史记录"
            >
              <History className="w-5 h-5" />
              {history.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              )}
            </button>
            
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="设置"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Drawers & Modals */}
      <HistoryDrawer 
        isOpen={isHistoryOpen} 
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelect={handleSelectHistory}
        onClear={() => saveHistory([])}
        onDelete={handleDeleteHistory}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={saveSettings}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">构建专业的学术文献检索方案</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            输入您的研究方向，AI 将自动拆解核心概念，并生成符合 <strong>{platformConfig.name}</strong> 语法的多层次检索策略。
          </p>
        </div>

        <InputForm onGenerate={handleGenerate} isLoading={loading} />

        {error && (
          <div className="max-w-3xl mx-auto bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700 mb-8">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">出错了</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="animate-fade-in-up">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-10">
              <ConceptDisplay concepts={result.concepts} platform={result.platform} />
              
              <div className="border-t border-gray-100 my-10"></div>

              <div>
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-rose-100 rounded-lg">
                    <Layers className="w-6 h-6 text-rose-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">第二步：分层组合策略 ({platformConfig.name})</h3>
                </div>

                <div className="space-y-6">
                  {result.strategies.map((strategy) => (
                    <StrategyCard 
                      key={strategy.id} 
                      strategy={strategy} 
                      platform={result.platform || currentPlatform} 
                      settings={settings}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="text-center text-gray-400 text-sm py-8">
        <p>© {new Date().getFullYear()} 分层检索策略生成器. Generated strategies are for reference only.</p>
        <p className="mt-1 text-xs opacity-60">
          {settings.useCustom ? `Custom API (${settings.model})` : 'Powered by Gemini'}
        </p>
      </footer>
    </div>
  );
};

export default App;