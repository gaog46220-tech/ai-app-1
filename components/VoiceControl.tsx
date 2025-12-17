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
    <div className="flex items-center gap-2 bg-white p-1 rounded-full shadow-sm border border-orange-100">
      <button
        onClick={onToggle}
        className={`p-2 rounded-full transition-all active:scale-95 ${isEnabled ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-400'}`}
        title={isEnabled ? "关闭语音" : "开启语音"}
      >
        {isEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
      </button>

      {isEnabled && (
        <div className="flex items-center gap-2 pr-2 animate-in fade-in slide-in-from-left duration-200">
          {/* Pause/Resume Button - Only show if actively speaking or paused */}
          {(isSpeaking || isPaused) && (
            <button
              onClick={onPauseResume}
              className="p-1 text-orange-600 hover:bg-orange-50 rounded-full transition-colors"
              title={isPaused ? "继续播报" : "暂停播报"}
            >
              {isPaused ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
            </button>
          )}

          <div className="w-px h-4 bg-gray-200 mx-1"></div>

          <div className="flex items-center">
            <Gauge size={16} className="text-orange-400 mr-1" />
            <select 
              value={rate.toString()} 
              onChange={(e) => onRateChange(parseFloat(e.target.value))}
              className="bg-transparent text-sm font-bold text-gray-600 focus:outline-none cursor-pointer w-14 appearance-none"
            >
              <option value="0.75">0.75x</option>
              <option value="1">1.0x</option>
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