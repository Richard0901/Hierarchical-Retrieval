export type SearchPlatform = 'scopus' | 'wos' | 'pubmed';

export interface Concept {
  id: string; // "A", "B", "C"
  name: string; // The core concept name
  keywords: string[]; // Synonyms, related terms, etc.
}

export interface SearchStrategy {
  id: string;
  name: string; // e.g., "核心组合", "扩展组合 1"
  formula: string; // e.g., "A AND B AND C"
  queryString: string; // The actual Scopus query
  description: string; // 检索领域代表
  scenario: string; // 使用场景
  expectedResult: string; // 预期结果分析
}

export interface GeneratedResult {
  concepts: Concept[];
  strategies: SearchStrategy[];
  platform?: SearchPlatform; // Track which platform generated this
}

export interface HistoryItem {
  id: string;
  topic: string;
  timestamp: number;
  result: GeneratedResult;
  platform: SearchPlatform;
}

export interface AppSettings {
  useCustom: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface OptimizedStrategyResult {
  refinedQuery: string;
  analysis: string;
}

export const PLATFORM_CONFIG: Record<SearchPlatform, { name: string; url: string; fieldLabel: string }> = {
  scopus: {
    name: 'Scopus',
    url: 'https://www.scopus.com/search/form.uri?display=advanced',
    fieldLabel: 'TITLE-ABS-KEY'
  },
  wos: {
    name: 'Web of Science',
    url: 'https://www.webofscience.com/wos/woscc/advanced-search',
    fieldLabel: 'TS (Topic)'
  },
  pubmed: {
    name: 'PubMed',
    url: 'https://pubmed.ncbi.nlm.nih.gov/advanced/',
    fieldLabel: '[Title/Abstract]'
  }
};