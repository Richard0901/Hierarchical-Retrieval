import React, { useState } from 'react';
import { SearchStrategy, SearchPlatform, AppSettings, OptimizedStrategyResult } from '../types';
import { Copy, Check, Info, Target, BarChart2, MessageSquarePlus, Sparkles, ArrowRight, Clipboard } from 'lucide-react';
import { optimizeSearchStrategy } from '../services/geminiService';

interface StrategyCardProps {
  strategy: SearchStrategy;
  platform?: SearchPlatform;
  settings?: AppSettings;
}

export const StrategyCard: React.FC<StrategyCardProps> = ({ strategy, platform = 'scopus', settings }) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState<OptimizedStrategyResult | null>(null);
  const [optCopied, setOptCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopy = (text: string, isOpt: boolean = false) => {
    navigator.clipboard.writeText(text);
    if (isOpt) {
      setOptCopied(true);
      setTimeout(() => setOptCopied(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOptimize = async () => {
    if (!feedback.trim()) return;
    
    setIsOptimizing(true);
    setError(null);
    try {
      const result = await optimizeSearchStrategy(
        strategy.queryString,
        feedback,
        platform as SearchPlatform,
        settings
      );
      setOptimizedResult(result);
    } catch (err) {
      setError("优化失败，请稍后重试。");
      console.error(err);
    } finally {
      setIsOptimizing(false);
    }
  };

  const isCore = strategy.formula.includes('A') && strategy.formula.includes('B') && strategy.formula.includes('C');

  return (
    <div className={`bg-white rounded-xl border ${isCore ? 'border-primary-200 shadow-lg ring-1 ring-primary-100' : 'border-gray-200 shadow-sm'} overflow-hidden transition-all hover:shadow-md mb-6`}>
      {/* Header */}
      <div className={`px-6 py-4 border-b border-gray-100 flex justify-between items-center ${isCore ? 'bg-primary-50' : 'bg-gray-50'}`}>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className={`font-bold text-lg ${isCore ? 'text-primary-800' : 'text-gray-800'}`}>
              {strategy.name}
            </h4>
            {isCore && <span className="bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">推荐</span>}
          </div>
          <code className="text-sm font-mono text-gray-500 bg-white px-2 py-0.5 rounded border border-gray-200 inline-block">
            {strategy.formula}
          </code>
        </div>
      </div>

      {/* Query Block */}
      <div className="p-6">
        <div className="relative group mb-6">
          <div className="bg-slate-800 rounded-lg p-4 pr-12 font-mono text-sm text-slate-300 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed shadow-inner">
            {strategy.queryString}
          </div>
          <button
            onClick={() => handleCopy(strategy.queryString)}
            className="absolute top-2 right-2 p-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md transition-colors shadow-md border border-slate-600"
            title="复制检索式"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Analysis Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Info className="w-3 h-3" /> 检索领域代表
            </span>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100 h-full">
              {strategy.description}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Target className="w-3 h-3" /> 使用场景
            </span>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100 h-full">
              {strategy.scenario}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <BarChart2 className="w-3 h-3" /> 预期结果
            </span>
            <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100 h-full">
              {strategy.expectedResult}
            </p>
          </div>
        </div>

        {/* Feedback Section */}
        <div className="border-t border-gray-100 pt-6">
          <div className="flex items-center gap-2 mb-3 text-gray-800 font-semibold">
            <MessageSquarePlus className="w-5 h-5 text-primary-600" />
            <span>检索反馈与优化</span>
          </div>
          
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <label className="block text-sm text-gray-600 mb-2">
              请输入检索结果反馈（例如：检索到了多少篇？粘贴按时间倒序的前20篇论文标题+摘要）：
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={`检索结果：158篇。\n\n1. Title: ...\nAbstract: ...\n\n2. Title: ...`}
              className="w-full h-32 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white mb-3"
            />
            
            <div className="flex justify-between items-center">
               <div className="text-xs text-gray-500">
                 {feedback.length > 0 && `${feedback.length} 字符`}
               </div>
               <button
                onClick={handleOptimize}
                disabled={!feedback.trim() || isOptimizing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all
                  ${!feedback.trim() || isOptimizing
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
                  }
                `}
              >
                {isOptimizing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在分析...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    分析并优化检索式
                  </>
                )}
              </button>
            </div>

            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}

            {/* Optimized Result Display */}
            {optimizedResult && (
              <div className="mt-6 animate-fade-in-up">
                <div className="flex items-center gap-2 mb-2 text-indigo-700 font-semibold text-sm">
                  <ArrowRight className="w-4 h-4" /> 优化后的结果
                </div>
                
                <div className="relative group mb-4">
                  <div className="bg-indigo-900 rounded-lg p-4 pr-12 font-mono text-sm text-indigo-100 overflow-x-auto whitespace-pre-wrap break-words shadow-inner border border-indigo-700">
                    {optimizedResult.refinedQuery}
                  </div>
                  <button
                    onClick={() => handleCopy(optimizedResult.refinedQuery, true)}
                    className="absolute top-2 right-2 p-2 bg-indigo-800 hover:bg-indigo-700 text-white rounded-md transition-colors shadow-md border border-indigo-600"
                    title="复制优化后的检索式"
                  >
                    {optCopied ? <Check className="w-4 h-4 text-green-400" /> : <Clipboard className="w-4 h-4" />}
                  </button>
                </div>

                <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-sm text-indigo-900 leading-relaxed">
                  <span className="font-semibold block mb-1">分析说明：</span>
                  {optimizedResult.analysis}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};