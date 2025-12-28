import React from 'react';
import { History, X, Clock, Trash2, ChevronRight } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onDelete: (id: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ 
  isOpen, 
  onClose, 
  history, 
  onSelect, 
  onClear,
  onDelete
}) => {
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <History className="w-5 h-5 text-primary-600" />
              生成历史
            </h2>
            <button onClick={onClose} className="p-1.5 hover:bg-white rounded-full transition-colors text-gray-500 shadow-sm border border-transparent hover:border-gray-200">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-3">
                <Clock className="w-12 h-12 opacity-20" />
                <p className="text-sm">暂无历史记录</p>
              </div>
            ) : (
              history.map((item) => (
                <div 
                  key={item.id}
                  className="group relative bg-white border border-gray-100 rounded-xl p-3 hover:shadow-md hover:border-primary-100 transition-all cursor-pointer"
                  onClick={() => onSelect(item)}
                >
                  <p className="font-medium text-gray-800 text-sm line-clamp-2 mb-2 group-hover:text-primary-700 transition-colors">
                    {item.topic}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary-400" />
                  </div>
                  
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                    title="删除"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {history.length > 0 && (
            <div className="p-4 border-t border-gray-100">
              <button 
                onClick={onClear}
                className="w-full flex items-center justify-center gap-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 py-2.5 rounded-lg transition-colors font-medium"
              >
                <Trash2 className="w-4 h-4" />
                清空历史记录
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};