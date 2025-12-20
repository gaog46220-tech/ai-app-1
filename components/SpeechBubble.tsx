
import React from 'react';

interface SpeechBubbleProps {
  text: string;
  isTyping: boolean;
}

/**
 * 对话气泡：展示旺旺当前正在说的话
 */
const SpeechBubble: React.FC<SpeechBubbleProps> = ({ text, isTyping }) => {
  return (
    <div className="relative max-w-[95%] mx-auto mb-4 z-10 transition-all">
      <div className="bg-white border-2 border-orange-200 rounded-3xl p-6 shadow-lg relative min-h-[100px] flex items-center justify-center">
        {isTyping ? (
          <div className="flex space-x-2">
            <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        ) : (
          <div className="prose prose-orange prose-sm max-h-80 overflow-y-auto scrollbar-hide font-medium text-base text-gray-700 whitespace-pre-wrap text-left w-full leading-relaxed">
            {text}
          </div>
        )}
        
        {/* 指向旺旺的小尾巴 */}
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-white border-b-2 border-r-2 border-orange-200 rotate-45"></div>
      </div>
    </div>
  );
};

export default SpeechBubble;
