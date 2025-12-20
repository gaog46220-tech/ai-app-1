
import React from 'react';
import { Volume2, Trash2, ArrowLeft, Maximize2 } from 'lucide-react';
import { WordCardData } from '../types';

interface WordBankProps {
  words: WordCardData[];
  onRemove: (word: string) => void;
  onClose: () => void;
  onSelect: (word: WordCardData) => void;
}

/**
 * 生词本：管理已收藏的单词
 */
const WordBank: React.FC<WordBankProps> = ({ words, onRemove, onClose, onSelect }) => {
  return (
    <div className="absolute inset-0 z-50 bg-white flex flex-col animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-orange-50">
        <button onClick={onClose} className="p-2 hover:bg-orange-100 rounded-full text-orange-700"><ArrowLeft size={24} /></button>
        <h2 className="text-lg font-bold text-orange-800">生词本 ({words.length})</h2>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {words.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <span className="text-6xl mb-4">📭</span>
            <p>还没有收藏任何单词汪！</p>
          </div>
        ) : (
          words.map((item, index) => (
            <div key={`${item.word}-${index}`} onClick={() => onSelect(item)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-2 cursor-pointer hover:border-orange-300 transition-all group">
              <div className="flex justify-between items-start">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-xl font-bold text-gray-800">{item.word}</h3>
                  <span className="text-sm text-gray-500 font-mono">/{item.pronunciation}/</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); onRemove(item.word); }}
                  className="text-gray-300 hover:text-red-500 p-1"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <p className="text-gray-700 font-medium">{item.meaning}</p>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-50">
                 <p className="text-xs text-gray-500 italic truncate max-w-[85%]">"{item.example}"</p>
                 <Maximize2 size={14} className="text-orange-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WordBank;
