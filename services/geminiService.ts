import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GeneratedResult, AppSettings, SearchPlatform, OptimizedStrategyResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const resultSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    concepts: {
      type: Type.ARRAY,
      description: "Concept decomposition (A, B, C) and their semantic groups.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Identifier like 'A', 'B', or 'C'" },
          name: { type: Type.STRING, description: "The core concept name" },
          keywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of synonyms, near-synonyms, abbreviations, formatted for the specific platform syntax."
          }
        },
        required: ["id", "name", "keywords"]
      }
    },
    strategies: {
      type: Type.ARRAY,
      description: "List of search strategies/combinations.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING, description: "Name of the combination, e.g., '核心组合 (A AND B AND C)'" },
          formula: { type: Type.STRING, description: "Logical formula, e.g., 'A AND B AND C'" },
          queryString: { type: Type.STRING, description: "The full, executable search string for the target platform" },
          description: { type: Type.STRING, description: "Representation of the search field/domain" },
          scenario: { type: Type.STRING, description: "When to use this strategy" },
          expectedResult: { type: Type.STRING, description: "Analysis of expected results" }
        },
        required: ["id", "name", "formula", "queryString", "description", "scenario", "expectedResult"]
      }
    }
  },
  required: ["concepts", "strategies"]
};

const optimizedResultSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    refinedQuery: { type: Type.STRING, description: "The optimized search string." },
    analysis: { type: Type.STRING, description: "Explanation of what was changed and why based on the feedback. Must be in Simplified Chinese." }
  },
  required: ["refinedQuery", "analysis"]
};

const getPlatformInstructions = (platform: SearchPlatform): string => {
  switch (platform) {
    case 'wos':
      return `
      - **平台语法**: Web of Science (Core Collection)
      - **字段限制**: 请主要使用主题字段检索，即 \`TS=("keyword")\`。
      - **通配符**: 使用 \`*\` 代表截词。
      - **逻辑运算符**: 必须使用大写 AND, OR, NOT。
      - **示例**: \`TS=("machine learning") OR TS=("deep learning")\`
      `;
    case 'pubmed':
      return `
      - **平台语法**: PubMed
      - **字段限制**: 请主要使用 \`[Title/Abstract]\` (即 \`[tiab]\`)。适当时可包含 \`[MeSH Terms]\`。
      - **通配符**: 使用 \`*\` 代表截词。
      - **逻辑运算符**: 必须使用大写 AND, OR, NOT。
      - **示例**: \`"machine learning"[Title/Abstract] OR "deep learning"[Title/Abstract]\`
      `;
    case 'scopus':
    default:
      return `
      - **平台语法**: Scopus
      - **字段限制**: 必须将关键词限定在 \`TITLE-ABS-KEY\` 字段中。
      - **通配符**: 使用 \`*\` 代表截词。
      - **逻辑运算符**: AND, OR, NOT。
      - **示例**: \`TITLE-ABS-KEY("machine learning") OR TITLE-ABS-KEY("deep learning")\`
      `;
  }
};

export const generateRetrievalStrategy = async (topic: string, platform: SearchPlatform, settings?: AppSettings): Promise<GeneratedResult> => {
  const platformInstructions = getPlatformInstructions(platform);
  
  const basePrompt = `
    我需要为我的研究主题：[${topic}] 寻找所有可以参考的论文。
    目标检索平台为：**${platform === 'wos' ? 'Web of Science' : platform === 'pubmed' ? 'PubMed' : 'Scopus'}**。
    请为我设计一套可直接用于该平台的、结构化的检索策略。

    请严格遵循以下步骤进行分析：

    1️⃣ 概念分解 (Concepts)
    - 识别主题中 3 个最核心、不可再分的物理或概念实体（概念 A / B / C）。
    - 如果概念不足 3 个，请根据上下文合理推断潜在的第 3 个维度（如方法、背景或特定应用）。

    2️⃣ 构建语义群 (Semantic Groups)
    - 为每一个核心概念构建：同义词、近义词、子类型、缩写、不同拼写方式。
    - **严格遵守以下平台特定语法规则**：
    ${platformInstructions}
    - 描述研究现象时：使用具体、可操作的过程性词汇。

    3️⃣ 组合检索与策略分析 (Strategies)
    请生成以下具体的检索式字符串：
    - 核心组合: A AND B AND C
    - 扩展组合 1: A AND B
    - 扩展组合 2: A AND C
    - 扩展组合 3: B AND C

    对每一个检索式，请提供：
    - 完整的检索字符串 (queryString)。注意：字符串必须语法正确，符合该平台要求（例如 WoS 必须有 TS=，Scopus 必须有 TITLE-ABS-KEY）。
    - 检索领域代表 (description)
    - 使用场景 (scenario)
    - 预期结果分析 (expectedResult)
  `;

  // --- CUSTOM API PATH ---
  if (settings?.useCustom && settings.baseUrl && settings.apiKey) {
    const jsonInstruction = `
    请直接返回 JSON 格式结果，不要包含 Markdown 格式标记（如 \`\`\`json）。
    JSON 结构必须严格如下：
    {
      "concepts": [
        { "id": "A", "name": "名称", "keywords": ["带语法的词1", "带语法的词2"] }
      ],
      "strategies": [
        { "id": "1", "name": "名称", "formula": "公式", "queryString": "检索式", "description": "描述", "scenario": "场景", "expectedResult": "预期" }
      ]
    }
    `;

    try {
      const baseUrl = settings.baseUrl.replace(/\/+$/, "");
      const endpoint = `${baseUrl}/chat/completions`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a helpful assistant specialized in academic literature retrieval strategies.' },
            { role: 'user', content: basePrompt + jsonInstruction }
          ],
          temperature: 0.2
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Custom API Error: ${response.status} ${response.statusText} - ${errText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) throw new Error("Custom API returned empty content");

      const cleanContent = content.replace(/```json\n?|```/g, '').trim();
      const result = JSON.parse(cleanContent) as GeneratedResult;
      result.platform = platform;
      return result;

    } catch (error) {
      console.error("Custom API Error:", error);
      throw error;
    }
  }

  // --- DEFAULT GEMINI PATH ---
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: basePrompt + "\n请以 JSON 格式输出。",
      config: {
        responseMimeType: "application/json",
        responseSchema: resultSchema,
        temperature: 0.2, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response generated");
    
    const result = JSON.parse(text) as GeneratedResult;
    result.platform = platform;
    return result;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const optimizeSearchStrategy = async (
  originalQuery: string,
  feedback: string,
  platform: SearchPlatform,
  settings?: AppSettings
): Promise<OptimizedStrategyResult> => {
  const platformInstructions = getPlatformInstructions(platform);

  const prompt = `
    我之前的检索式是：
    ${originalQuery}
    
    该检索式是针对 **${platform}** 平台的。

    用户的反馈如下（包含检索到的篇数和前20篇论文的标题+摘要）：
    """
    ${feedback}
    """

    请根据上述反馈进行分析：
    1. 检索到的文献是否与研究主题相关？
    2. 是否存在噪音（不相关的结果）？如果是，是否需要排除某些词（NOT）或缩小关键词范围？
    3. 如果结果太少，是否需要增加同义词或放宽限制？

    请优化检索式，并解释优化的原因。
    严格遵守 **${platform}** 的语法规则：
    ${platformInstructions}

    请以 JSON 格式输出，包含 refinedQuery (字符串) 和 analysis (字符串)。
    **注意：analysis 字段必须使用简体中文撰写。**
  `;

  // --- CUSTOM API PATH ---
  if (settings?.useCustom && settings.baseUrl && settings.apiKey) {
     const jsonInstruction = `
    请直接返回 JSON 格式结果，不要包含 Markdown 格式标记（如 \`\`\`json）。
    JSON 结构必须严格如下：
    {
      "refinedQuery": "优化后的检索式",
      "analysis": "分析说明（简体中文）"
    }
    `;

    try {
      const baseUrl = settings.baseUrl.replace(/\/+$/, "");
      const endpoint = `${baseUrl}/chat/completions`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are an expert in academic search query optimization.' },
            { role: 'user', content: prompt + jsonInstruction }
          ],
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`Custom API Error`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty content");

      const cleanContent = content.replace(/```json\n?|```/g, '').trim();
      return JSON.parse(cleanContent) as OptimizedStrategyResult;

    } catch (error) {
      console.error("Custom API Optimization Error:", error);
      throw error;
    }
  }

  // --- DEFAULT GEMINI PATH ---
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: optimizedResultSchema,
        temperature: 0.3,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response generated");
    return JSON.parse(text) as OptimizedStrategyResult;
  } catch (error) {
    console.error("Gemini Optimization Error:", error);
    throw error;
  }
};