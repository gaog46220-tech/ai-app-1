
import React, { useEffect, useState, useRef } from 'react';
import { X, Mic, MicOff, Waves } from 'lucide-react';
import { connectEnglishLive } from '../services/geminiService';

/**
 * 实时英语对话组件：全屏沉浸模式
 */
const LiveConversation: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [status, setStatus] = useState<'connecting' | 'active' | 'closed'>('connecting');
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  useEffect(() => {
    // 1. 初始化 AudioContext
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputContext = audioContextRef.current;
    const outputNode = outputContext.createGain();
    outputNode.connect(outputContext.destination);

    // 2. 连接 Live API
    const sessionPromise = connectEnglishLive({
      onopen: () => {
        setStatus('active');
        setupMicrophone(sessionPromise);
      },
      onmessage: async (message: any) => {
        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (base64Audio) {
          nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputContext.currentTime);
          const audioBuffer = await decodeAudioData(decode(base64Audio), outputContext, 24000, 1);
          const source = outputContext.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(outputNode);
          source.start(nextStartTimeRef.current);
          nextStartTimeRef.current += audioBuffer.duration;
          sourcesRef.current.add(source);
          source.onended = () => sourcesRef.current.delete(source);
        }
        if (message.serverContent?.interrupted) {
          sourcesRef.current.forEach(s => s.stop());
          sourcesRef.current.clear();
          nextStartTimeRef.current = 0;
        }
      },
      onclose: () => setStatus('closed'),
      onerror: () => setStatus('closed'),
    });

    sessionRef.current = sessionPromise;

    return () => {
      sessionRef.current?.then((s: any) => s.close());
      outputContext.close();
    };
  }, []);

  const setupMicrophone = async (promise: Promise<any>) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const inputContext = new AudioContext({ sampleRate: 16000 });
    const source = inputContext.createMediaStreamSource(stream);
    const processor = inputContext.createScriptProcessor(4096, 1, 1);

    processor.onaudioprocess = (e) => {
      if (isMuted) return;
      const inputData = e.inputBuffer.getChannelData(0);
      
      // 简单的音量计算供可视化
      let sum = 0;
      for(let i=0; i<inputData.length; i++) sum += inputData[i]*inputData[i];
      setVolume(Math.sqrt(sum/inputData.length));

      const pcmData = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcmData[i] = inputData[i] * 32768;
      }
      promise.then(session => {
        session.sendRealtimeInput({ media: { data: encode(new Uint8Array(pcmData.buffer)), mimeType: 'audio/pcm;rate=16000' } });
      });
    };

    source.connect(processor);
    processor.connect(inputContext.destination);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-indigo-900 text-white flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
        <X size={28} />
      </button>

      <div className="text-center mb-12">
        <h2 className="text-3xl font-black mb-2">Wang Wang English Chat</h2>
        <p className="text-indigo-200">{status === 'connecting' ? '正在嗅探连接中...' : '旺旺正在倾听，开始对话吧！'}</p>
      </div>

      {/* 可视化动态圆环 */}
      <div className="relative w-64 h-64 mb-12">
        <div className="absolute inset-0 bg-white/10 rounded-full animate-ping" style={{ animationDuration: '3s', transform: `scale(${1 + volume * 2})` }}></div>
        <div className="absolute inset-4 bg-indigo-500 rounded-full flex items-center justify-center overflow-hidden border-4 border-indigo-300 shadow-2xl">
           <img src="https://img.icons8.com/bubbles/200/000000/dog.png" alt="dog" className="w-40 h-40" />
        </div>
      </div>

      <div className="flex gap-6 items-center">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`p-6 rounded-full transition-all active:scale-95 ${isMuted ? 'bg-red-500' : 'bg-white/20 hover:bg-white/30'}`}
        >
          {isMuted ? <MicOff size={32} /> : <Mic size={32} />}
        </button>
        <div className="bg-white/10 px-6 py-4 rounded-3xl flex items-center gap-3">
          <Waves className={volume > 0.05 ? "animate-pulse text-green-400" : "text-indigo-400"} />
          <span className="font-mono text-sm">LIVE AUDIO ENABLED</span>
        </div>
      </div>
    </div>
  );
};

// --- 音频辅助函数 ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}
function encode(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
}

export default LiveConversation;
