
import React from 'react';
import { Volume2, VolumeX, Gauge, Pause, Play } from 'lucide-react';

interface VoiceControlProps {
  isEnabled: boolean;
  onToggle: () => void;
  rate: number;
  onRateChange: (rate: number) => void;
  isPaused: boolean;
  isSpeaking: boolean;
  onPauseResume: () => void;
}

/**
 * 语音播报开关与参数调节
 */
const VoiceControl: React.FC<VoiceControlProps> = ({ 
  isEnabled, 
  onToggle, 
  rate, 
  onRateChange,
  isPaused,
  isSpeaking,
  onPauseResume
}) => {
  return (
    <div className="flex items-center gap-2 bg-white p-1 rounded-full shadow-sm border border-orange-100 h-10">
      <button
        onClick={onToggle}
        className={`p-2 rounded-full transition-all ${isEnabled ? 'bg-orange-500 text-white shadow-sm' : 'bg-gray-100 text-gray-400'}`}
        title={isEnabled ? "关闭语音播报" : "开启语音播报"}
      >
        {isEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>

      {isEnabled && (
        <div className="flex items-center gap-1 pr-2 animate-in fade-in slide-in-from-right duration-300">
          {/* 只有在说话或已暂停时显示暂停/播放按钮 */}
          {(isSpeaking || isPaused) && (
            <button 
              onClick={onPauseResume} 
              className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-full transition-colors"
              title={isPaused ? "恢复播放" : "暂停播放"}
            >
              {isPaused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
            </button>
          )}

          <div className="w-px h-4 bg-gray-200 mx-1"></div>

          <div className="flex items-center">
            <Gauge size={14} className="text-orange-400 mr-1" />
            <select 
              value={rate.toString()} 
              onChange={(e) => onRateChange(parseFloat(e.target.value))}
              className="bg-transparent text-xs font-bold text-gray-600 focus:outline-none cursor-pointer w-12 appearance-none"
            >
              <option value="0.75">0.75x</option>
              <option value="1.0">1.0x</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceControl;
