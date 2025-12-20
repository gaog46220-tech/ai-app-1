
import React from 'react';
import { Volume2, X, ArrowRight, Heart, Check } from 'lucide-react';
import { WordCardData } from '../types';

interface FlashCardProps {
  data: WordCardData;
  onClose: () => void;
  onNext: () => void;
  loading: boolean;
  progressCurrent: number;
  progressTotal: number;
  onSave: (word: WordCardData) => void;
  isSaved: boolean;
}

/**
 * 单词学习卡片：核心学习交互界面
 */
const FlashCard: React.FC<FlashCardProps> = ({ 
  data, 
  onClose, 
  onNext, 
  loading, 
  progressCurrent, 
  progressTotal,
  onSave,
  isSaved
}) => {
  
  // 浏览器原生朗读单词或例句
  const playAudio = (text: string, isEnglish: boolean = true) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isEnglish ? 'en-US' : 'zh-CN';
    utterance.rate = 0.85; 
    window.speechSynthesis.speak(utterance);
  };

  const isReviewMode = progressTotal === 0; 

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-orange-100 flex flex-col relative">
        
        {/* 顶部学习进度条 */}
        {!isReviewMode && (
          <div className="h-1 bg-gray-100 w-full flex">
               <div className="bg-orange-400 h-full transition-all duration-500" style={{ width: `${(progressCurrent / progressTotal) * 100}%` }}></div>
          </div>
        )}

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10">
          <X size={24} />
        </button>
        
        {/* 卡片主内容 */}
        <div className="p-8 flex flex-col items-center text-center mt-4">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-4xl font-black text-gray-800 tracking-tight">{data.word}</h2>
              <button onClick={() => playAudio(data.word)} className="text-orange-500 hover:scale-110 transition-transform p-2">
                <Volume2 size={24} />
              </button>
            </div>
            
            <p className="text-lg font-mono text-gray-400 mb-6">/{data.pronunciation}/</p>
            
            <div className="bg-orange-50 w-full p-4 rounded-2xl mb-8">
               <p className="text-xl font-bold text-orange-800">{data.meaning}</p>
            </div>

            <div className="text-left w-full space-y-4">
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">地道例句</p>
                  <p className="text-gray-700 font-medium italic">"{data.example}"</p>
                  <button onClick={() => playAudio(data.example)} className="flex items-center gap-1 mt-1 text-xs text-orange-400 font-bold hover:text-orange-600">
                    <Volume2 size={12} />
                    <span>朗读例句</span>
                  </button>
               </div>
               <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">翻译</p>
                  <p className="text-gray-600">{data.translation}</p>
               </div>
            </div>
        </div>

        {/* 底部操作区：收藏与下一个 */}
        <div className="p-6 border-t border-gray-100 flex gap-3">
            <button 
              onClick={() => onSave(data)}
              className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${isSaved ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500'}`}
            >
              <Heart size={20} fill={isSaved ? "currentColor" : "none"} />
              <span>{isSaved ? "已收藏" : "收藏"}</span>
            </button>

            {!isReviewMode && (
              <button 
                onClick={onNext}
                disabled={loading}
                className="flex-[1.5] py-4 bg-orange-500 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-600 active:scale-95 disabled:opacity-50"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 
                 (progressCurrent === progressTotal ? <><Check size={20} /><span>完成学习</span></> : <><ArrowRight size={20} /><span>下一个</span></>)}
              </button>
            )}
        </div>
      </div>
    </div>
  );
};
export default FlashCard;
