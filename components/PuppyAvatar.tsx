import React, { useState, useEffect } from 'react';
import { PuppyState } from '../types';

interface PuppyAvatarProps {
  state: PuppyState;
}

const PuppyAvatar: React.FC<PuppyAvatarProps> = ({ state }) => {
  const [blinking, setBlinking] = useState(false);

  // Auto blinking logic
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 200);
    }, 4000 + Math.random() * 2000); // Random blink every 4-6 seconds

    return () => clearInterval(blinkInterval);
  }, []);

  const isSleeping = state === PuppyState.SLEEPING;
  const isTalking = state === PuppyState.TALKING;
  const isHappy = state === PuppyState.HAPPY;
  const isEating = state === PuppyState.EATING;
  const isExercising = state === PuppyState.EXERCISING;
  const isAlert = state === PuppyState.ALERT;
  const isAngry = state === PuppyState.ANGRY;
  const isReading = state === PuppyState.READING;

  // Container Classes
  let containerAnimClass = "animate-breathe"; // Default breathing
  if (isExercising || isHappy || isTalking || isReading) containerAnimClass = "animate-bounce";
  if (isAngry) containerAnimClass = "animate-shake";
  if (isSleeping) containerAnimClass = "";

  // Head Classes
  let headColorClass = "bg-amber-300 border-amber-400";
  if (isAngry) headColorClass = "bg-red-200 border-red-300";

  return (
    <div className={`relative w-full h-64 flex items-end justify-center my-6 transition-all duration-300 ${containerAnimClass}`}>
      
      {/* TAIL (New!) - Behind body */}
      <div className={`absolute bottom-4 left-1/2 ml-10 w-4 h-24 bg-amber-400 rounded-full origin-bottom border-2 border-amber-500 -z-10 transition-transform duration-300 ${isHappy || isExercising || isReading ? 'animate-wiggle' : 'rotate-12'}`}></div>

      {/* Dog Head */}
      <div className={`relative w-44 h-40 ${headColorClass} rounded-[2.5rem] z-10 transition-colors duration-300 ease-in-out border-4 shadow-xl`}>
        
        {/* Ears */}
        {/* Left Ear */}
        <div className={`absolute -left-6 top-2 w-16 h-28 ${isAngry ? 'bg-red-300 border-red-400' : 'bg-amber-400 border-amber-500'} rounded-b-[3rem] rounded-t-2xl transform -rotate-12 origin-top border-2 shadow-sm transition-all duration-500 
          ${isAlert || isReading ? '-rotate-[30deg] -translate-y-2' : ''}
          ${isAngry ? '-rotate-[5deg]' : ''}
          ${isExercising ? 'animate-pulse' : ''}
        `}></div>
        {/* Right Ear */}
        <div className={`absolute -right-6 top-2 w-16 h-28 ${isAngry ? 'bg-red-300 border-red-400' : 'bg-amber-400 border-amber-500'} rounded-b-[3rem] rounded-t-2xl transform rotate-12 origin-top border-2 shadow-sm transition-all duration-500 
          ${isAlert || isReading ? 'rotate-[30deg] -translate-y-2' : ''}
          ${isAngry ? 'rotate-[5deg]' : ''}
          ${isExercising ? 'animate-pulse' : ''}
        `}></div>

        {/* Face Inner */}
        <div className="relative w-full h-full overflow-hidden rounded-[2.5rem]">
            
            {/* Eyebrows (New!) - Critical for expression */}
            <div className="absolute top-10 w-full flex justify-center gap-12 z-20">
               {/* Left Eyebrow */}
               <div className={`w-8 h-1.5 bg-amber-800 rounded-full transition-all duration-300 transform 
                 ${isAngry ? 'rotate-45 translate-y-2' : ''} 
                 ${isHappy || isReading ? '-rotate-12 -translate-y-1' : ''}
                 ${isAlert ? '-translate-y-3' : ''}
               `}></div>
               {/* Right Eyebrow */}
               <div className={`w-8 h-1.5 bg-amber-800 rounded-full transition-all duration-300 transform 
                 ${isAngry ? '-rotate-45 translate-y-2' : ''} 
                 ${isHappy || isReading ? 'rotate-12 -translate-y-1' : ''}
                 ${isAlert ? '-translate-y-3' : ''}
               `}></div>
            </div>

            {/* Eyes */}
            <div className="absolute top-16 w-full flex justify-center gap-10">
                {/* Left Eye */}
                <div className={`relative w-5 h-5 transition-transform duration-100 ${(!isSleeping && !isAngry && blinking) ? 'scale-y-10' : ''}`}>
                   {isSleeping ? (
                       <div className="w-full h-0.5 bg-amber-900 mt-2.5 rounded-full transform rotate-3"></div>
                   ) : (isHappy || isReading) ? (
                       <div className="w-full h-3 border-t-4 border-gray-900 rounded-t-full mt-2"></div>
                   ) : (
                       <div className="w-full h-full bg-gray-900 rounded-full flex items-start justify-center overflow-hidden">
                           <div className="w-2 h-2 bg-white rounded-full mt-1 ml-1"></div>
                           {isAngry && <div className="absolute top-0 w-full h-2 bg-red-200 rotate-12"></div>}
                       </div>
                   )}
                </div>
                {/* Right Eye */}
                <div className={`relative w-5 h-5 transition-transform duration-100 ${(!isSleeping && !isAngry && blinking) ? 'scale-y-10' : ''}`}>
                   {isSleeping ? (
                       <div className="w-full h-0.5 bg-amber-900 mt-2.5 rounded-full transform -rotate-3"></div>
                   ) : (isHappy || isReading) ? (
                       <div className="w-full h-3 border-t-4 border-gray-900 rounded-t-full mt-2"></div>
                   ) : (
                       <div className="w-full h-full bg-gray-900 rounded-full flex items-start justify-center overflow-hidden">
                           <div className="w-2 h-2 bg-white rounded-full mt-1 ml-1"></div>
                           {isAngry && <div className="absolute top-0 w-full h-2 bg-red-200 -rotate-12"></div>}
                       </div>
                   )}
                </div>
            </div>

            {/* Snout */}
            <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 w-24 h-16 bg-amber-100/90 rounded-[1.5rem] flex flex-col items-center pt-2 shadow-sm backdrop-blur-sm">
                {/* Nose */}
                <div className="w-8 h-5 bg-gray-900 rounded-[1rem] mb-1"></div>
                
                {/* Mouth */}
                <div className="relative w-full flex justify-center h-8">
                    
                    {/* Talking Mouth */}
                    {(isTalking || isReading) && (
                        <div className="w-8 h-6 bg-red-800 rounded-b-full animate-pulse border-2 border-red-900 mt-1 overflow-hidden">
                             <div className="w-4 h-3 bg-pink-400 rounded-full mx-auto mt-3"></div>
                        </div>
                    )}
                    
                    {/* Happy/Exercise/Eating Mouth (Open Smile) */}
                    {!isTalking && !isReading && (isHappy || isExercising || isEating) && (
                        <div className="w-10 h-6 bg-red-800 rounded-b-full border-2 border-red-900 mt-0 relative overflow-hidden transition-all">
                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-4 bg-pink-400 rounded-t-lg"></div>
                        </div>
                    )}

                    {/* Angry Mouth */}
                    {isAngry && (
                         <div className="w-10 h-4 border-t-4 border-gray-800 rounded-t-[50%] mt-3"></div>
                    )}

                    {/* Idle / Alert / Sleeping Mouth (Closed) */}
                    {!isTalking && !isReading && !isHappy && !isExercising && !isEating && !isAngry && (
                        <div className="flex gap-0.5 mt-1 transition-all">
                           <div className="w-4 h-3 border-b-2 border-gray-800 rounded-full transform -rotate-12"></div>
                           <div className="w-4 h-3 border-b-2 border-gray-800 rounded-full transform rotate-12"></div>
                        </div>
                    )}
                </div>
            </div>

            {/* Cheeks/Blush */}
            {(isHappy || isTalking || isReading) && (
                <>
                <div className="absolute top-20 left-4 w-6 h-4 bg-pink-300 rounded-full opacity-40 blur-sm"></div>
                <div className="absolute top-20 right-4 w-6 h-4 bg-pink-300 rounded-full opacity-40 blur-sm"></div>
                </>
            )}
        </div>
      </div>
      
      {/* Body Hint */}
      <div className="absolute bottom-0 w-36 h-20 bg-amber-300 rounded-t-[3rem] -z-0 border-x-4 border-t-4 border-amber-400"></div>
      
      {/* Paws */}
      <div className={`absolute bottom-0 left-14 w-12 h-8 bg-amber-200 rounded-t-2xl border-2 border-amber-300 border-b-0 z-20 flex justify-center gap-1 pt-4 transition-transform ${isExercising ? '-translate-y-4' : ''}`}>
           <div className="w-0.5 h-3 bg-amber-400/50"></div>
           <div className="w-0.5 h-3 bg-amber-400/50"></div>
      </div>
      <div className={`absolute bottom-0 right-14 w-12 h-8 bg-amber-200 rounded-t-2xl border-2 border-amber-300 border-b-0 z-20 flex justify-center gap-1 pt-4 transition-transform ${isExercising ? '-translate-y-4' : ''}`}>
           <div className="w-0.5 h-3 bg-amber-400/50"></div>
           <div className="w-0.5 h-3 bg-amber-400/50"></div>
      </div>

      {/* Floating Icons/Effects */}
      {isSleeping && (
        <div className="absolute -top-8 right-8 flex space-x-1">
             <span className="text-3xl font-bold text-blue-400 animate-bounce" style={{animationDelay: '0ms'}}>Z</span>
             <span className="text-2xl font-bold text-blue-300 animate-bounce" style={{animationDelay: '150ms'}}>z</span>
             <span className="text-xl font-bold text-blue-200 animate-bounce" style={{animationDelay: '300ms'}}>z</span>
        </div>
      )}
      {isAlert && <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-5xl animate-bounce">❗</div>}
      {isEating && <div className="absolute bottom-4 left-0 text-4xl animate-bounce">🍖</div>}
      {isAngry && <div className="absolute -top-6 right-10 text-4xl animate-pulse">💢</div>}
      {isReading && <div className="absolute -top-6 right-10 text-4xl animate-bounce">👓</div>}
      {(isHappy && !isEating) && <div className="absolute -top-4 left-10 text-3xl animate-bounce">✨</div>}

    </div>
  );
};

export default PuppyAvatar;