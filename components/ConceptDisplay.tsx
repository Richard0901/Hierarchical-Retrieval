import React from 'react';
import { Concept, SearchPlatform, PLATFORM_CONFIG } from '../types';
import { Database, Tag } from 'lucide-react';

interface ConceptDisplayProps {
  concepts: Concept[];
  platform?: SearchPlatform;
}

export const ConceptDisplay: React.FC<ConceptDisplayProps> = ({ concepts, platform = 'scopus' }) => {
  const colors = {
    A: "bg-blue-50 border-blue-200 text-blue-800",
    B: "bg-emerald-50 border-emerald-200 text-emerald-800",
    C: "bg-purple-50 border-purple-200 text-purple-800",
  };
  
  const iconColors = {
    A: "text-blue-500",
    B: "text-emerald-500",
    C: "text-purple-500",
  };

  const fieldLabel = PLATFORM_CONFIG[platform]?.fieldLabel || 'Fields';

  return (
    <div className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-100 rounded-lg">
          <Database className="w-6 h-6 text-indigo-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">第一步：概念分解与语义群构建</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {concepts.map((concept) => {
          const colorClass = colors[concept.id as keyof typeof colors] || colors.A;
          const iconColor = iconColors[concept.id as keyof typeof iconColors] || iconColors.A;

          return (
            <div key={concept.id} className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className={`px-5 py-4 border-b border-gray-100 flex justify-between items-center ${colorClass} bg-opacity-40`}>
                <span className="font-bold text-lg flex items-center gap-2">
                  <span className={`w-8 h-8 rounded-full bg-white flex items-center justify-center text-sm font-extrabold shadow-sm ${iconColor}`}>
                    {concept.id}
                  </span>
                  {concept.name}
                </span>
              </div>
              
              <div className="p-5 flex-1 bg-white">
                <div className="flex flex-wrap gap-2">
                  {concept.keywords.map((keyword, idx) => (
                    <span 
                      key={idx} 
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium bg-gray-100 text-gray-700 border border-gray-200"
                    >
                      <Tag className="w-3 h-3 mr-1.5 opacity-50" />
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
              <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 text-xs text-gray-500 flex justify-between">
                <span>范围: {fieldLabel}</span>
                <span>词数: {concept.keywords.length}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};