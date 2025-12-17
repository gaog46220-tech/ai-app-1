import React, { useState } from 'react';
import { Send } from 'lucide-react';

interface ChatInterfaceProps {
  onSendMessage: (text: string) => void;
  isTyping: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSendMessage, isTyping }) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  return (
    <div className="bg-white border-t border-orange-100 p-4 safe-area-bottom">
      <form onSubmit={handleSubmit} className="flex gap-3 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="对旺旺说点什么..."
          className="flex-1 bg-gray-50 text-gray-800 rounded-full px-6 py-3 border border-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300 shadow-inner"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isTyping}
          className="bg-orange-500 text-white p-3 rounded-full shadow-lg hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
        >
          <Send size={24} />
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;