
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Settings, BookHeart, Cpu, BarChart3, GraduationCap, Mic2, Lightbulb } from 'lucide-react';
import { PuppyState, Reminder, ReminderType, WordCardData } from './types';
import { 
  createChatSession, 
  sendMessageToGemini, 
  fetchTechNews, 
  fetchFinanceNews, 
  fetchCommonKnowledge, 
  fetchEnglishWord 
} from './services/geminiService';
import PuppyAvatar from './components/PuppyAvatar';
import ChatInterface from './components/ChatInterface';
import SpeechBubble from './components/SpeechBubble';
import ReminderControl from './components/ReminderControl';
import VoiceControl from './components/VoiceControl';
import WordSetup from './components/WordSetup';
import FlashCard from './components/FlashCard';
import LiveConversation from './components/LiveConversation';

const DEFAULT_REMINDERS: Reminder[] = [
  { id: '1', type: ReminderType.WAKE_UP, label: '早安叫醒', time: '07:30', enabled: true },
  { id: '2', type: ReminderType.NEWS, label: '今日热点', time: '08:45', enabled: true },
];

function App() {
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    const saved = localStorage.getItem('wangwang_reminders');
    return saved ? JSON.parse(saved) : DEFAULT_REMINDERS;
  });
  const [puppyState, setPuppyState] = useState<PuppyState>(PuppyState.IDLE);
  const [isTyping, setIsTyping] = useState(false);
  const [displayText, setDisplayText] = useState("汪！主人，我是全能助手旺旺！想做什么？🐶");
  const [showSettings, setShowSettings] = useState(false);
  
  // 语音播报核心状态
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [voiceRate, setVoiceRate] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  // 单词与对话状态
  const [showWordSetup, setShowWordSetup] = useState(false);
  const [currentCard, setCurrentCard] = useState<WordCardData | null>(null);
  const [showLiveChat, setShowLiveChat] = useState(false);

  const chatSessionRef = useRef(createChatSession());
  const synth = window.speechSynthesis;

  // 语音播报封装
  const speakText = useCallback((text: string) => {
    if (!isVoiceEnabled || !text) return;
    synth.cancel();
    const cleanText = text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '');
    if (!cleanText.trim()) return;
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'zh-CN';
    utterance.rate = voiceRate;
    utterance.onstart = () => { setIsSpeaking(true); setIsPaused(false); };
    utterance.onend = () => { setIsSpeaking(false); setIsPaused(false); };
    utterance.onerror = () => { setIsSpeaking(false); setIsPaused(false); };
    synth.speak(utterance);
  }, [isVoiceEnabled, voiceRate]);

  // 定时检查提醒
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const todayString = now.toDateString();

      setReminders(prev => {
        let changed = false;
        const next = prev.map(r => {
          // 只检查带有时间且开启的提醒
          if (r.enabled && r.time && r.time === currentTime && r.lastTriggered !== todayString) {
            handleReminderTrigger(r);
            changed = true;
            return { ...r, lastTriggered: todayString };
          }
          return r;
        });
        return changed ? next : prev;
      });
    };

    const timer = setInterval(checkReminders, 1000 * 30);
    return () => clearInterval(timer);
  }, []);

  const handleReminderTrigger = async (reminder: Reminder) => {
    setPuppyState(PuppyState.ALERT);
    setIsTyping(true);
    const prompt = `提醒用户：${reminder.label}。请根据提醒类型用旺旺最热情贴心的语气（中文）进行提醒。`;
    const text = await sendMessageToGemini(chatSessionRef.current, prompt);
    setDisplayText(text);
    setIsTyping(false);
    setPuppyState(PuppyState.HAPPY);
    speakText(text);
  };

  const handlePauseResume = useCallback(() => {
    if (synth.speaking) {
      if (synth.paused) {
        synth.resume();
        setIsPaused(false);
      } else {
        synth.pause();
        setIsPaused(true);
      }
    }
  }, []);

  useEffect(() => {
    if (!isVoiceEnabled) {
      synth.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, [isVoiceEnabled]);

  const handleFeature = async (type: 'tech' | 'finance' | 'knowledge') => {
    setPuppyState(PuppyState.TALKING);
    setIsTyping(true);
    let result = "";
    if (type === 'tech') result = await fetchTechNews();
    if (type === 'finance') result = await fetchFinanceNews();
    if (type === 'knowledge') result = await fetchCommonKnowledge();
    setDisplayText(result);
    setIsTyping(false);
    setPuppyState(PuppyState.HAPPY);
    speakText(result);
  };

  const handleSendMessage = async (text: string) => {
    setIsTyping(true);
    setPuppyState(PuppyState.TALKING);
    const response = await sendMessageToGemini(chatSessionRef.current, text);
    setDisplayText(response);
    setIsTyping(false);
    setPuppyState(PuppyState.HAPPY);
    speakText(response);
  };

  // 持久化 reminders
  useEffect(() => {
    localStorage.setItem('wangwang_reminders', JSON.stringify(reminders));
  }, [reminders]);

  return (
    <div className="h-[100dvh] bg-orange-50 flex flex-col overflow-hidden font-sans">
      <header className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-orange-100 z-30">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 shadow-inner">
            <BookHeart size={24} />
          </div>
          <h1 className="text-xl font-black text-orange-800 tracking-tight">旺旺Pro</h1>
        </div>
        <div className="flex items-center gap-3">
          <VoiceControl 
            isEnabled={isVoiceEnabled} 
            onToggle={() => setIsVoiceEnabled(!isVoiceEnabled)} 
            rate={voiceRate} 
            onRateChange={setVoiceRate} 
            isSpeaking={isSpeaking} 
            isPaused={isPaused} 
            onPauseResume={handlePauseResume} 
          />
          <button onClick={() => setShowSettings(true)} className="p-2 bg-white rounded-full shadow-sm border border-orange-100 hover:bg-orange-50 transition-colors">
            <Settings size={22} className="text-gray-600" />
          </button>
        </div>
      </header>

      <main className="flex-1 relative flex flex-col items-center p-4">
        <div className="w-full max-w-lg flex flex-col flex-1">
          <div className="flex-1 flex flex-col justify-center py-4">
            <SpeechBubble text={displayText} isTyping={isTyping} />
            <PuppyAvatar state={puppyState} />
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <FeatureButton onClick={() => handleFeature('tech')} icon={<Cpu size={20} />} label="科技动态" color="bg-blue-500" />
            <FeatureButton onClick={() => handleFeature('finance')} icon={<BarChart3 size={20} />} label="财经早报" color="bg-amber-600" />
            <FeatureButton onClick={() => handleFeature('knowledge')} icon={<Lightbulb size={20} />} label="每日百科" color="bg-emerald-500" />
            <FeatureButton onClick={() => setShowWordSetup(true)} icon={<GraduationCap size={20} />} label="英语词汇" color="bg-orange-500" />
            <div className="col-span-2">
              <button 
                onClick={() => setShowLiveChat(true)}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl shadow-lg flex items-center justify-center gap-3 font-bold hover:bg-indigo-700 transition-all active:scale-[0.98]"
              >
                <Mic2 size={24} /> 开启英语语音口语陪练汪！
              </button>
            </div>
          </div>
        </div>

        {showLiveChat && <LiveConversation onClose={() => setShowLiveChat(false)} />}
        {showWordSetup && <WordSetup onStart={async (n) => { 
          setShowWordSetup(false); 
          setPuppyState(PuppyState.READING);
          const word = await fetchEnglishWord([]);
          if (word) setCurrentCard(word);
          setPuppyState(PuppyState.HAPPY);
        }} onClose={() => setShowWordSetup(false)} onOpenBank={() => {}} />}
        
        {showSettings && (
          <div className="absolute inset-0 z-50 bg-white">
            <ReminderControl 
              reminders={reminders} 
              onToggle={(id) => setReminders(prev => prev.map(r => r.id === id ? {...r, enabled: !r.enabled} : r))} 
              onTimeChange={(id, time) => setReminders(prev => prev.map(r => r.id === id ? {...r, time} : r))} 
              onLabelChange={(id, label) => setReminders(prev => prev.map(r => r.id === id ? {...r, label} : r))} 
              onAdd={(type) => setReminders(prev => [...prev, { 
                id: Date.now().toString(), 
                type: type || ReminderType.OTHER, 
                label: type === ReminderType.TODO ? '待办事项' : '新任务', 
                time: type === ReminderType.TODO ? undefined : '09:00', 
                enabled: true 
              }])} 
              onDelete={(id) => setReminders(prev => prev.filter(r => r.id !== id))} 
              onClose={()=>setShowSettings(false)} 
            />
          </div>
        )}

        {currentCard && <FlashCard data={currentCard} onClose={() => setCurrentCard(null)} onNext={async ()=>{
          const word = await fetchEnglishWord([]);
          if (word) setCurrentCard(word);
        }} loading={false} progressCurrent={1} progressTotal={0} onSave={()=>{}} isSaved={false} />}
      </main>

      <ChatInterface onSendMessage={handleSendMessage} isTyping={isTyping} />
    </div>
  );
}

function FeatureButton({ icon, label, onClick, color }: { icon: any, label: string, onClick: any, color: string }) {
  return (
    <button 
      onClick={onClick}
      className={`${color} text-white p-4 rounded-2xl shadow-md flex items-center gap-2 font-bold hover:brightness-110 transition-all active:scale-95 text-sm sm:text-base`}
    >
      {icon} {label}
    </button>
  );
}

export default App;
