import React from 'react';
import { Volume2, X, ArrowRight, Heart, Check } from 'lucide-react';
import { WordCardData } from '../types';

interface FlashCardProps {
  data: WordCardData;
  onClose: () => void;
  onNext: () => void;
  loading?: boolean;
  progressCurrent: number;
  progressTotal: number;
  onSave: (data: WordCardData) => void;
  isSaved: boolean;
}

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
  
  const playAudio = (text: string, isEnglish: boolean = true) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = isEnglish ? 'en-US' : 'zh-CN';
    // Use a slightly slower rate for learning
    utterance.rate = 0.9; 
    window.speechSynthesis.speak(utterance);
  };

  const isFinished = progressCurrent >= progressTotal;
  const isReviewMode = progressTotal === 0; // If total is 0, we are just viewing a saved card

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-orange-100 flex flex-col relative transform transition-all hover:scale-[1.02]">
        
        {/* Header decoration & Progress (Only show progress if not in review mode) */}
        {!isReviewMode && (
          <div className="h-1 bg-gray-100 w-full flex">
               <div 
                 className="bg-orange-400 h-full transition-all duration-500" 
                 style={{ width: `${(progressCurrent / progressTotal) * 100}%` }}
               ></div>
          </div>
        )}
        
        {/* Top Controls */}
        {!isReviewMode && (
          <div className="absolute top-4 left-4 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
              {progressCurrent} / {progressTotal}
          </div>
        )}
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors z-10"
        >
          <X size={24} />
        </button>

        <div className="p-8 flex flex-col items-center text-center mt-4">
          
          {/* Word Section */}
          <div className="mb-6 w-full relative">
            <h2 className="text-4xl font-extrabold text-gray-800 mb-2 tracking-tight">{data.word}</h2>
            <div 
              className="flex items-center justify-center gap-2 text-orange-600 bg-orange-50 px-3 py-1 rounded-full cursor-pointer hover:bg-orange-100 transition-colors inline-flex active:scale-95" 
              onClick={() => playAudio(data.word)}
            >
              <span className="font-mono text-lg">/{data.pronunciation}/</span>
              <Volume2 size={18} />
            </div>

            {/* Save Button */}
            <button 
               onClick={(e) => {
                 e.stopPropagation();
                 onSave(data);
               }}
               className={`absolute right-0 top-0 p-2 rounded-full transition-all ${isSaved ? 'text-red-500 bg-red-50' : 'text-gray-300 hover:text-red-300'}`}
               title={isSaved ? "已收藏" : "加入生词本"}
            >
               <Heart size={24} fill={isSaved ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Meaning Section */}
          <div className="w-full border-t border-gray-100 pt-6 mb-6">
            <p className="text-xl font-bold text-gray-700 mb-2">{data.meaning}</p>
          </div>

          {/* Example Section */}
          <div className="bg-orange-50/50 rounded-xl p-4 w-full text-left relative group">
            <div className="flex justify-between items-start gap-2">
               <p className="text-gray-600 italic mb-2 font-medium">"{data.example}"</p>
               <button 
                 onClick={() => playAudio(data.example)}
                 className="text-orange-400 hover:text-orange-600 p-1 rounded-full hover:bg-orange-100 transition-colors flex-shrink-0"
                 title="朗读例句"
               >
                 <Volume2 size={16} />
               </button>
            </div>
            <p className="text-sm text-gray-500">{data.translation}</p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-center">
          {isReviewMode ? (
             <button 
               onClick={onClose}
               className="flex items-center gap-2 px-8 py-3 rounded-full font-bold shadow-lg transition-all active:scale-95 bg-gray-500 hover:bg-gray-600 text-white"
             >
               <Check size={20} />
               <span>关闭卡片</span>
             </button>
          ) : (
            <button 
              onClick={onNext}
              disabled={loading}
              className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-lg transition-all active:scale-95 disabled:opacity-70 disabled:cursor-wait ${isFinished ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-orange-500 hover:bg-orange-600 text-white'}`}
            >
              {loading ? '加载中...' : isFinished ? '完成学习' : '下一个单词'}
              <ArrowRight size={20} />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default FlashCard;