import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Settings, ChevronLeft, BookHeart } from 'lucide-react';
import { PuppyState, Reminder, ReminderType, Message, WordCardData } from './types';
import { 
  createChatSession, 
  sendMessageToGemini, 
  fetchTechNews, 
  fetchFinanceNews, 
  fetchCommonKnowledge, 
  fetchEnglishWord, 
  startEnglishConversation 
} from './services/geminiService';
import PuppyAvatar from './components/PuppyAvatar';
import ChatInterface from './components/ChatInterface';
import ReminderControl from './components/ReminderControl';
import SpeechBubble from './components/SpeechBubble';
import FlashCard from './components/FlashCard';
import VoiceControl from './components/VoiceControl';
import WordSetup from './components/WordSetup';
import WordBank from './components/WordBank';

const DEFAULT_REMINDERS: Reminder[] = [
  { id: '1', type: ReminderType.WAKE_UP, label: '早安叫醒', time: '07:00', enabled: true },
  { id: '2', type: ReminderType.NEWS, label: '每日新闻', time: '08:30', enabled: true },
  { id: '3', type: ReminderType.LUNCH, label: '午餐时间', time: '12:00', enabled: true },
  { id: '4', type: ReminderType.BREAK, label: '休息一下', time: '15:00', enabled: true },
  { id: '5', type: ReminderType.EXERCISE, label: '运动时间', time: '18:00', enabled: true },
];

function App() {
  const [reminders, setReminders] = useState<Reminder[]>(DEFAULT_REMINDERS);
  const [messages, setMessages] = useState<Message[]>([]);
  const [puppyState, setPuppyState] = useState<PuppyState>(PuppyState.IDLE);
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [displayText, setDisplayText] = useState("汪！嗨，我是旺旺！🐶");
  const [showEnglishMenu, setShowEnglishMenu] = useState(false);
  
  // Voice Mode State
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [isVoicePaused, setIsVoicePaused] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Flashcard & Learning State
  const [currentCard, setCurrentCard] = useState<WordCardData | null>(null);
  const [isCardLoading, setIsCardLoading] = useState(false);
  const [showWordSetup, setShowWordSetup] = useState(false);
  const [showWordBank, setShowWordBank] = useState(false);
  const [learningTarget, setLearningTarget] = useState(0);
  const [learningProgress, setLearningProgress] = useState(0);
  
  // Word Bank (Saved Words)
  const [savedWords, setSavedWords] = useState<WordCardData[]>([]);

  const chatSessionRef = useRef(createChatSession());
  
  // Ref to store speech utterance to prevent garbage collection
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load saved words from local storage
  useEffect(() => {
    const saved = localStorage.getItem('旺旺_savedWords');
    if (saved) {
      try {
        setSavedWords(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load saved words");
      }
    }
  }, []);

  // Save words to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('旺旺_savedWords', JSON.stringify(savedWords));
  }, [savedWords]);

  // Text-to-Speech Helper with SOFT mode
  const speakText = useCallback((text: string, forceRate?: number) => {
    if (!isVoiceEnabled || !text) return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    if (utteranceRef.current) {
        utteranceRef.current = null;
    }

    setIsVoicePaused(false);
    setIsSpeaking(false);

    // Strip emojis
    const cleanText = text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '');

    if (!cleanText.trim()) return;

    // Small timeout to ensure cancel works and allow state to clear
    setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utteranceRef.current = utterance; // Keep ref to prevent GC

        const hasChinese = /[\u4e00-\u9fa5]/.test(cleanText);
        utterance.lang = hasChinese ? 'zh-CN' : 'en-US';
        
        // Use the forced rate if provided (for restarting), otherwise state
        utterance.rate = forceRate ?? voiceRate; 
        
        // Make it "Soft & Cute" - pitch 1.1 is friendlier but not too high
        utterance.pitch = 1.1; 

        utterance.onstart = () => {
          setIsSpeaking(true);
          setIsVoicePaused(false);
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setIsVoicePaused(false);
          utteranceRef.current = null;
        };

        utterance.onerror = (e) => {
          console.error("Speech error", e);
          setIsSpeaking(false);
          setIsVoicePaused(false);
          utteranceRef.current = null;
        };

        window.speechSynthesis.speak(utterance);
    }, 10);
  }, [isVoiceEnabled, voiceRate]);

  // Effect: When Rate changes, if we were speaking, restart with new rate
  useEffect(() => {
    if (isVoiceEnabled && isSpeaking && !isVoicePaused) {
       // Restart current text with new rate
       speakText(displayText);
    }
  }, [voiceRate, isVoiceEnabled]); 

  const handlePauseResume = () => {
    if (isVoicePaused) {
      window.speechSynthesis.resume();
      setIsVoicePaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsVoicePaused(true);
    }
  };

  const updateDisplay = useCallback((text: string) => {
    setDisplayText(text);
    if (!text.includes("正在")) {
        speakText(text);
    }
  }, [speakText]);

  const addMessage = useCallback((text: string, role: 'user' | 'model', isReminder = false) => {
    const newMessage: Message = { id: Date.now().toString() + Math.random(), role, text, timestamp: new Date(), isReminder };
    setMessages((prev) => [...prev, newMessage]);
    if (role === 'model') {
      updateDisplay(text);
    }
  }, [updateDisplay]);

  const handleSendMessage = async (text: string) => {
    addMessage(text, 'user');
    setIsTyping(true);
    setPuppyState(PuppyState.TALKING);
    
    try {
      const response = await sendMessageToGemini(chatSessionRef.current, text);
      addMessage(response, 'model');
    } catch (e) {
      addMessage("汪... 我脑子有点乱。", 'model');
    } finally {
      setIsTyping(false);
      setTimeout(() => setPuppyState(PuppyState.IDLE), 3000);
    }
  };

  // --- Feature Handlers ---

  const handleTechNews = async () => {
    setIsTyping(true);
    setPuppyState(PuppyState.READING);
    setDisplayText("正在搜索最新的科技新闻... 📱");
    try {
      const content = await fetchTechNews();
      addMessage(content, 'model');
    } catch (e) {
      addMessage("搜索科技新闻失败了。", 'model');
    } finally {
      setIsTyping(false);
      setTimeout(() => setPuppyState(PuppyState.IDLE), 3000);
    }
  };

  const handleFinanceNews = async () => {
    setIsTyping(true);
    setPuppyState(PuppyState.READING);
    setDisplayText("正在查看今日股市和财经消息... 📈");
    try {
      const content = await fetchFinanceNews();
      addMessage(content, 'model');
    } catch (e) {
      addMessage("财经新闻获取失败。", 'model');
    } finally {
      setIsTyping(false);
      setTimeout(() => setPuppyState(PuppyState.IDLE), 3000);
    }
  };

  const handleTrivia = async () => {
    setIsTyping(true);
    setPuppyState(PuppyState.TALKING);
    setDisplayText("让我想想... 有什么有趣的知识呢... 💡");
    try {
      const content = await fetchCommonKnowledge();
      addMessage(content, 'model');
    } catch (e) {
      addMessage("我想不出常识了...", 'model');
    } finally {
      setIsTyping(false);
      setTimeout(() => setPuppyState(PuppyState.IDLE), 3000);
    }
  };

  // Step 1: Open Setup
  const handleOpenWordSetup = () => {
    setShowWordSetup(true);
  };

  // Step 2: Start Learning Session
  const handleStartLearning = (count: number) => {
    setShowWordSetup(false);
    setLearningTarget(count);
    setLearningProgress(0);
    setCurrentCard(null); // Reset current card
    // When starting new session, we can optionally pass previously learned words to avoid
    fetchNextWord(true); // pass true for "initial" call
  };

  // Step 3: Fetch Word Loop
  const fetchNextWord = async (isInitial = false) => {
    // If we finished the session (check logic: if progress equals target, we are done)
    if (!isInitial && learningProgress >= learningTarget && learningTarget > 0) {
        handleCloseFlashcard(true); // Close with success
        return;
    }

    setIsCardLoading(true);
    if (!currentCard) {
        setPuppyState(PuppyState.READING);
        setDisplayText(`正在准备第 ${learningProgress + 1} 个单词... 📖`);
    }
    
    try {
      // Pass saved words to try and avoid them
      const excludeList = savedWords.map(w => w.word);
      const cardData = await fetchEnglishWord(excludeList);
      
      if (cardData) {
        setCurrentCard(cardData);
        setLearningProgress(prev => prev + 1);
        setPuppyState(PuppyState.HAPPY);
      } else {
        addMessage("汪... 单词书好像丢了。", 'model');
        setCurrentCard(null);
      }
    } catch (e) {
      addMessage("获取单词失败了。", 'model');
      setCurrentCard(null);
    } finally {
      setIsCardLoading(false);
    }
  };

  const handleCloseFlashcard = (finished = false) => {
    setCurrentCard(null);
    setLearningTarget(0); // Reset learning session
    setLearningProgress(0);
    
    if (finished) {
       addMessage(`汪！太棒了！你今天完成了学习任务！🎉`, 'model');
       setPuppyState(PuppyState.HAPPY);
    } else {
       // Only say "Closed" if we actually closed a card, not just transitioning
       if (currentCard) {
          // updateDisplay("单词本已关闭。休息一下吧！📘");
          setPuppyState(PuppyState.IDLE);
       }
    }
  };
  
  // View a specific word from the Word Bank
  const handleViewSavedWord = (word: WordCardData) => {
    setShowWordBank(false); // Close list
    setCurrentCard(word);   // Show card
    setLearningTarget(0);   // 0 means "Review Mode" (no progress bar)
    setLearningProgress(0);
  };

  const toggleSaveWord = (word: WordCardData) => {
    setSavedWords(prev => {
      const exists = prev.some(w => w.word === word.word);
      if (exists) {
        return prev.filter(w => w.word !== word.word);
      } else {
        return [...prev, word];
      }
    });
  };

  const removeSavedWord = (wordText: string) => {
    setSavedWords(prev => prev.filter(w => w.word !== wordText));
  };

  const handleEnglishChat = async () => {
    setIsTyping(true);
    setPuppyState(PuppyState.HAPPY);
    setDisplayText("OK! Let's switch to English mode! 🎙️");
    try {
      const content = await startEnglishConversation(chatSessionRef.current);
      addMessage(content, 'model');
    } catch (e) {
      addMessage("Can't start conversation.", 'model');
    } finally {
      setIsTyping(false);
      setTimeout(() => setPuppyState(PuppyState.IDLE), 3000);
      setShowEnglishMenu(false); 
    }
  };

  // --- End Feature Handlers ---

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTimeString = `${currentHours}:${currentMinutes}`;
      const todayDateString = now.toDateString();

      setReminders(prevReminders => {
        return prevReminders.map(reminder => {
          if (reminder.enabled && 
              reminder.time === currentTimeString && 
              reminder.lastTriggered !== todayDateString) {
            handleReminderTrigger(reminder);
            return { ...reminder, lastTriggered: todayDateString };
          }
          return reminder;
        });
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []); 

  const handleReminderTrigger = (reminder: Reminder) => {
    let message = "";
    let state = PuppyState.ALERT;

    switch (reminder.type) {
      case ReminderType.WAKE_UP:
        message = "汪！汪！早上好！太阳晒屁股啦！☀️🐶";
        state = PuppyState.HAPPY;
        break;
      case ReminderType.NEWS:
        handleTechNews(); 
        return; 
      case ReminderType.LUNCH:
        message = "吧唧吧唧！午饭时间到！别忘了吃点好吃的！🍖";
        state = PuppyState.EATING;
        break;
      case ReminderType.BREAK:
        message = "该伸伸腿了！休息一下，喝口水吧！💧";
        state = PuppyState.EXERCISING; 
        break;
      case ReminderType.EXERCISE:
        message = "我们去跑步吧！或者做点运动。健康就是财富！🏃‍♂️";
        state = PuppyState.EXERCISING;
        break;
      default:
        message = `汪！提醒时间到：${reminder.label}！别忘了哦！🔔`;
        state = PuppyState.HAPPY;
    }

    setPuppyState(state);
    addMessage(message, 'model', true);
  };

  const toggleReminder = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const changeReminderTime = (id: string, newTime: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, time: newTime } : r));
  };

  const changeReminderLabel = (id: string, newLabel: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, label: newLabel } : r));
  };

  const addNewReminder = () => {
    const newId = Date.now().toString();
    const newReminder: Reminder = {
      id: newId,
      type: ReminderType.OTHER,
      label: '新提醒事项',
      time: '09:00',
      enabled: true
    };
    setReminders(prev => [...prev, newReminder]);
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="h-[100dvh] w-full bg-orange-50 overflow-hidden flex flex-col relative max-w-md mx-auto shadow-2xl">
      
      {/* App Header */}
      <div className="flex justify-between items-center p-4 z-20">
        <div className="flex items-center gap-2">
            <span className="text-2xl">🐾</span>
            <h1 className="text-lg font-bold text-orange-800">旺旺小助手</h1>
        </div>
        <div className="flex gap-2 items-center">
          <VoiceControl 
            isEnabled={isVoiceEnabled} 
            onToggle={() => {
              const newState = !isVoiceEnabled;
              setIsVoiceEnabled(newState);
              if (!newState) {
                window.speechSynthesis.cancel();
                if (utteranceRef.current) utteranceRef.current = null;
                setIsSpeaking(false);
                setIsVoicePaused(false);
              } else {
                speakText(displayText);
              }
            }}
            rate={voiceRate}
            onRateChange={setVoiceRate}
            isPaused={isVoicePaused}
            isSpeaking={isSpeaking}
            onPauseResume={handlePauseResume}
          />
          <button 
            onClick={() => setShowWordBank(true)}
            className="p-2 bg-white rounded-full shadow-sm text-green-600 active:scale-95 transition-transform"
            title="生词本"
          >
            <BookHeart size={24} />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 bg-white rounded-full shadow-sm text-orange-600 active:scale-95 transition-transform"
          >
            <Settings size={24} />
          </button>
        </div>
      </div>

      {/* Main Interaction Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative px-4 pb-20">
        
        {/* Modals/Overlays */}
        {showWordSetup && (
          <WordSetup 
            onStart={handleStartLearning}
            onClose={() => setShowWordSetup(false)}
            onOpenBank={() => {
              setShowWordSetup(false);
              setShowWordBank(true);
            }}
          />
        )}

        {showWordBank && (
          <WordBank 
            words={savedWords}
            onRemove={removeSavedWord}
            onClose={() => setShowWordBank(false)}
            onSelect={handleViewSavedWord}
          />
        )}

        {currentCard && (
           <FlashCard 
              data={currentCard} 
              onClose={() => handleCloseFlashcard(false)} 
              onNext={() => fetchNextWord(false)}
              loading={isCardLoading}
              progressCurrent={learningProgress}
              progressTotal={learningTarget}
              onSave={toggleSaveWord}
              isSaved={savedWords.some(w => w.word === currentCard.word)}
           />
        )}

        {/* Speech Bubble Area */}
        <div className="w-full mb-4">
             <SpeechBubble text={displayText} isTyping={isTyping} />
        </div>

        {/* Puppy Avatar */}
        <div className="z-0">
             <PuppyAvatar state={puppyState} />
        </div>

        {/* Quick Actions Bar */}
        <div className="mt-8 w-full">
           {!showEnglishMenu ? (
             <div className="flex gap-4 overflow-x-auto pb-4 px-2 scrollbar-hide justify-center">
                <ActionButton 
                  icon="📱" 
                  label="科技新闻" 
                  onClick={handleTechNews} 
                  color="blue" 
                />
                <ActionButton 
                  icon="📈" 
                  label="财经新闻" 
                  onClick={handleFinanceNews} 
                  color="purple" 
                />
                <ActionButton 
                  icon="💡" 
                  label="常识分享" 
                  onClick={handleTrivia} 
                  color="orange" 
                />
                <ActionButton 
                  icon="🅰️" 
                  label="英语学习" 
                  onClick={() => setShowEnglishMenu(true)} 
                  color="green" 
                />
             </div>
           ) : (
             <div className="flex gap-4 overflow-x-auto pb-4 px-2 scrollbar-hide justify-center items-center bg-orange-100/50 p-2 rounded-2xl mx-4">
                <button onClick={() => setShowEnglishMenu(false)} className="p-3 bg-white rounded-full text-gray-500 hover:bg-gray-100">
                  <ChevronLeft size={24} />
                </button>
                <ActionButton 
                  icon="🃏" 
                  label="背单词" 
                  onClick={handleOpenWordSetup} 
                  color="green" 
                />
                <ActionButton 
                  icon="🗣️" 
                  label="英语对话" 
                  onClick={handleEnglishChat} 
                  color="blue" 
                />
             </div>
           )}
        </div>
      </div>

      {/* Bottom Input */}
      <div className="z-20">
        <ChatInterface 
          onSendMessage={handleSendMessage}
          isTyping={isTyping}
        />
      </div>

      {/* Settings Overlay */}
      {showSettings && (
        <div className="absolute inset-0 bg-white z-50 animate-in slide-in-from-bottom duration-300">
           <ReminderControl 
             reminders={reminders}
             onToggle={toggleReminder}
             onTimeChange={changeReminderTime}
             onLabelChange={changeReminderLabel}
             onAdd={addNewReminder}
             onDelete={deleteReminder}
             onClose={() => setShowSettings(false)}
           />
        </div>
      )}
    </div>
  );
}

// Helper Component for Quick Actions
const ActionButton = ({ icon, label, onClick, color }: { icon: string, label: string, onClick: () => void, color: string }) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
    orange: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    green: 'bg-green-100 text-green-700 hover:bg-green-200',
    red: 'bg-red-100 text-red-700 hover:bg-red-200',
  };

  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl ${colorClasses[color]} shadow-sm transition-transform active:scale-95`}
    >
      <span className="text-xl mb-1">{icon}</span>
      <span className="text-xs font-bold whitespace-nowrap">{label}</span>
    </button>
  );
};

export default App;