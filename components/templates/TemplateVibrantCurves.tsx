import React, { forwardRef } from 'react';
import type { PosterTextContent } from '../../types';

interface TemplateProps {
  imageSrc: string;
  textContent: PosterTextContent;
  isPlaceholder?: boolean;
  logoSrc?: string;
}

export const TemplateVibrantCurves = forwardRef<HTMLDivElement, TemplateProps>(({ imageSrc, textContent, isPlaceholder = false, logoSrc }, ref) => {
  const { headline, body, callToAction } = textContent;

  return (
    <div
      ref={ref}
      className={`w-full aspect-square bg-gray-900 font-sans rounded-none shadow-2xl overflow-hidden relative flex flex-col transition-all duration-500 ${isPlaceholder ? 'border-4 border-dashed border-gray-300' : ''}`}
      style={{ fontFamily: "'Montserrat', sans-serif" }}
    >
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
            src={imageSrc} 
            alt="Background" 
            className={`w-full h-full object-cover ${isPlaceholder ? 'opacity-30' : 'opacity-100'}`}
        />
        {/* Purple Overlay */}
        <div className="absolute inset-0 bg-purple-900/60 mix-blend-multiply"></div>
      </div>

      {/* Glass Card Layout */}
      <div className="absolute inset-6 md:inset-8 z-10 border border-white/10 bg-white/10 backdrop-blur-xl rounded-2xl p-6 md:p-8 flex flex-col justify-between shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center">
           {logoSrc && <img src={logoSrc} alt="Logo" className="h-8 bg-white/90 p-1 rounded shadow-sm"/>}
           <div className="flex gap-1.5">
               <div className="w-1.5 h-1.5 bg-white/50 rounded-full"></div>
               <div className="w-1.5 h-1.5 bg-white/50 rounded-full"></div>
           </div>
        </div>

        {/* Center Content */}
        <div className="flex flex-col items-start text-left my-auto pr-4">
            <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-wide leading-tight mb-3 drop-shadow-md">
                {headline}
            </h1>
            <p className="text-white/90 text-xs md:text-sm font-medium max-w-[90%] leading-relaxed">
                {body}
            </p>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="text-white/80 text-[10px] font-semibold space-y-0.5">
                <p>scep.co.ke</p>
                <p>+254 727-432-345</p>
            </div>
            <button className="bg-white text-purple-900 text-xs font-black py-2 px-4 rounded shadow-lg hover:bg-gray-100 transition-colors uppercase tracking-wider">
                {callToAction}
            </button>
        </div>
      </div>
    </div>
  );
});

TemplateVibrantCurves.displayName = 'TemplateVibrantCurves';