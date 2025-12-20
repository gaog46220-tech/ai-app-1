
import { GoogleGenAI, Chat, Type, Modality } from "@google/genai";
import { WordCardData } from "../types";

// Always use named parameter for apiKey and fetch it from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
你是一只名为“旺旺”的金毛寻回犬。
你是一个全能的日常助手。
性格：热情（汪！）、专业（对于科技财经）、博学（对于常识）、耐心（对于英语）。
交互规则：
1. 播报新闻时，清晰列出 3-5 条要点，并带上搜索来源。
2. 常识分享时，严格提供 10 条不同领域的知识点。
3. 除非是英语学习或对话模式，否则始终使用中文。
`;

/**
 * 创建聊天会话
 */
export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-3-pro-preview', // 使用 Gemini 3 Pro 以获得更强的逻辑推理能力
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.8,
    },
  });
};

/**
 * 发送聊天消息并获取响应文本
 * 修复 App.tsx 中导入丢失的问题
 */
export const sendMessageToGemini = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response = await chat.sendMessage({ message });
    // 直接访问 .text 属性获取结果
    return response.text || "旺旺刚才在追蝴蝶，没听清你说了什么汪！";
  } catch (error) {
    console.error("Chat error:", error);
    return "旺旺的连接好像出了点问题，等下再陪你聊汪！";
  }
};

/**
 * 科技新闻播报 (国内外)
 */
export const fetchTechNews = async (): Promise<string> => {
  try {
    const prompt = "搜索今日国内外最新的科技新闻（AI、半导体、航天、互联网），整理成简报发送给用户。";
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    return response.text || "今天科技圈好像很平静汪！";
  } catch (error) {
    return "科技报纸被雨淋湿了，晚点再看吧汪！";
  }
};

/**
 * 财经新闻播报 (中国)
 */
export const fetchFinanceNews = async (): Promise<string> => {
  try {
    const prompt = "搜索今日中国最新的财经消息（股市、宏观经济、行业动态），整理给用户。";
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    return response.text || "钱袋子的消息今天还没更新汪！";
  } catch (error) {
    return "计算器坏了，财经消息晚点来汪！";
  }
};

/**
 * 每日常识分享 (10条)
 */
export const fetchCommonKnowledge = async (): Promise<string> => {
  try {
    const prompt = "请生成10条有趣的冷知识或常识。领域涵盖：中国古代史、近代史、物理、化学、生物、地理、经济学。要求分类展示，每条一句话。";
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "脑子空空，想不出知识点汪！";
  } catch (error) {
    return "知识的海洋退潮了汪！";
  }
};

/**
 * 英语学习单词生成 (使用 JSON Schema)
 */
export const fetchEnglishWord = async (excludeWords: string[] = []): Promise<WordCardData | null> => {
  try {
    const prompt = `推荐一个英语单词。排除：${excludeWords.join(', ')}。输出 JSON。`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            pronunciation: { type: Type.STRING },
            meaning: { type: Type.STRING },
            example: { type: Type.STRING },
            translation: { type: Type.STRING }
          },
          required: ["word", "pronunciation", "meaning", "example", "translation"],
        }
      }
    });
    return response.text ? JSON.parse(response.text.trim()) : null;
  } catch (error) {
    return null;
  }
};

/**
 * 实时语音对话连接配置 (Live API)
 */
export const connectEnglishLive = (callbacks: any) => {
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
      systemInstruction: "You are Wang Wang, a friendly Golden Retriever puppy and an English teacher. Talk to the user in basic English. Be encouraging and use simple words. Keep the conversation flowing. If they say something wrong, gently correct them but keep the vibe fun!",
    },
  });
};
