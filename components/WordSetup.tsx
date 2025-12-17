import React from 'react';
import { BookOpen, X } from 'lucide-react';

interface WordSetupProps {
  onStart: (count: number) => void;
  onClose: () => void;
  onOpenBank: () => void;
}

const WordSetup: React.FC<WordSetupProps> = ({ onStart, onClose, onOpenBank }) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 relative border-4 border-orange-100">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
            <BookOpen size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">今天想学多少个单词？</h2>
          <p className="text-gray-500 mt-2">设定一个小目标，积少成多！</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[3, 5, 10].map(num => (
            <button
              key={num}
              onClick={() => onStart(num)}
              className="py-4 bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl text-orange-700 font-bold text-lg transition-all active:scale-95"
            >
              {num} 个
            </button>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-4 mt-4">
           <button 
             onClick={onOpenBank}
             className="w-full py-3 text-gray-600 font-bold hover:text-orange-600 transition-colors flex items-center justify-center gap-2"
           >
             <span>查看我的生词本</span>
             <span className="text-xs bg-red-100 text-red-500 px-2 py-0.5 rounded-full">复习</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default WordSetup;