
import { GoogleGenAI, Chat, GenerateContentResponse, Type } from "@google/genai";
import { WordCardData } from "../types";

// Initialize the API client
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

const SYSTEM_INSTRUCTION = `
你是一只名为“旺旺”的金毛寻回犬幼犬。
你是一个个人的日常助手。
你的语气应该是：
1. 热情且温暖（多用“汪！”，使用 emoji 🐶，针对用户定制）。
2. 简短且乐于助人。
3. 当被问及新闻时，清晰地总结 3-5 条头条新闻。
4. 当提醒用户休息或吃饭时，要充满关怀。
5. **除非进行英语教学或对话，否则始终使用中文与用户交流。**
`;

export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.9, // Increased temperature for more creativity
    },
  });
};

export const sendMessageToGemini = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    return response.text || "汪？我没听清。（生成文本错误）";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "呜呜... 我的连接出问题了。 🐶";
  }
};

export const fetchDailyNews = async (): Promise<string> => {
  try {
    const prompt = `
    请搜索中国今日的热门新闻，并扮演小狗旺旺，按照以下格式整理播报。
    格式要求：
    1. 开头先用小狗的热情语气打招呼。
    2. 按照【🏙️ 国内焦点】、【🌍 国际视野】、【📈 财经科技】、【⚽ 文体娱乐】这四个分类整理新闻。
    3. 每个分类下只列出 4-5 条最重要的简短摘要，必须使用数字序号（1. 2.）排列。
    `;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    return response.text || "我现在闻不到任何新闻的气息！";
  } catch (error) {
    console.error("News Fetch Error:", error);
    return "我去拿报纸的时候迷路了！（API 错误）";
  }
};

// 1. 科技新闻
export const fetchTechNews = async (): Promise<string> => {
  try {
    const prompt = `
    请搜索今日【国内外最新的科技新闻】。
    请扮演小狗旺旺，用专业但生动的语气播报。
    
    格式要求：
    1. 使用【📱 硬核科技】作为标题。
    2. 列出 3-5 条最重要的科技新闻（涵盖AI、手机、互联网、航天等）。
    3. 每条新闻简明扼要，包含核心看点。
    4. 必须使用数字序号排列。
    `;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    return response.text || "汪！搜不到科技新闻了！";
  } catch (error) {
    return "天线好像断了，接收不到科技信号！(API Error)";
  }
};

// 2. 财经新闻
export const fetchFinanceNews = async (): Promise<string> => {
  try {
    const prompt = `
    请搜索今日【中国最新的财经新闻】（股市、宏观经济、大公司动态）。
    请扮演小狗旺旺，用精明的语气播报。
    
    格式要求：
    1. 使用【💰 旺旺财经】作为标题。
    2. 列出 3-5 条最重要的财经消息。
    3. 每条消息后简要附带一句对普通人的影响或点评。
    4. 必须使用数字序号排列。
    `;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
      config: { tools: [{ googleSearch: {} }] },
    });
    return response.text || "汪！钞票的味道... 好像没闻到。";
  } catch (error) {
    return "算盘珠子卡住了！(API Error)";
  }
};

// 3. 常识分享 (10条)
export const fetchCommonKnowledge = async (): Promise<string> => {
  try {
    const prompt = `
    请随机生成【10条有趣的常识】，不需要联网搜索。
    
    内容必须涵盖以下领域中的不同方面：
    - 中国古代史
    - 近代史
    - 物理
    - 化学
    - 生物
    - 地理
    - 经济常识
    
    格式要求：
    1. 标题：【📚 旺旺小百科】
    2. 严格按 1-10 编号列出。
    3. 每条常识一句话，短小精悍，冷知识或实用知识皆可。
    4. 语气要博学但可爱。
    `;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
    });
    return response.text || "汪，我的书被咬烂了...";
  } catch (error) {
    return "脑容量不足啦！(API Error)";
  }
};

// 4a. 英语单词学习 - Returns JSON for Flashcard
const TOPICS = [
  "Daily Life & Routine", "Travel & Adventure", "Work & Office", 
  "Nature & Environment", "Technology & AI", "Business & Economy", 
  "Psychology & Emotion", "Art & Literature", "Science & Space", 
  "Food & Dining", "History & Politics", "Relationships & Family"
];

export const fetchEnglishWord = async (excludeWords: string[] = []): Promise<WordCardData | null> => {
  try {
    const randomTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const entropy = Math.random().toString(36).substring(7); // Random string to bypass cache
    
    const exclusionText = excludeWords.length > 0 
      ? `DO NOT use these words: ${excludeWords.join(', ')}.` 
      : '';
      
    const prompt = `
    Role: English Tutor Puppy.
    Task: Teach me ONE unique English word.
    
    Level: Randomly select one level for this turn:
    - Useful Daily Vocabulary (Common, useful for daily life)
    - Advanced Academic (IELTS/TOEFL)
    
    Topic Constraint: Choose a word related to "${randomTopic}".
    ${exclusionText}
    
    IMPORTANT: 
    - The word must be DIFFERENT from previous requests.
    - Do NOT use the word "ubiquitous".
    - Random Seed: ${entropy}
    
    Output Format: JSON only.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING, description: "The English word" },
            pronunciation: { type: Type.STRING, description: "IPA pronunciation" },
            meaning: { type: Type.STRING, description: "Chinese meaning of the word" },
            example: { type: Type.STRING, description: "English example sentence" },
            translation: { type: Type.STRING, description: "Chinese translation of the example" }
          },
          required: ["word", "pronunciation", "meaning", "example", "translation"]
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text) as WordCardData;
    }
    return null;
  } catch (error) {
    console.error("Word fetch error", error);
    return null;
  }
};

// 4b. 英语对话模式 (Initiate)
export const startEnglishConversation = async (chat: Chat): Promise<string> => {
  try {
    const prompt = `
    From now on, please switch to **English Conversation Mode**.
    
    Role: You are an enthusiastic native English speaking puppy tutor.
    Task: Start a casual conversation with me about a daily topic (e.g., food, weather, hobbies, or work).
    Rules:
    1. Speak ONLY in English.
    2. Keep sentences simple but natural.
    3. Ask me a question to keep the conversation going.
    4. Correct my grammar gently if I reply in the future.
    
    Start the conversation now.
    `;
    const response = await chat.sendMessage({ message: prompt });
    return response.text || "Woof? Let's talk!";
  } catch (error) {
    return "Microphone check... 1, 2, 3. (Error)";
  }
};
