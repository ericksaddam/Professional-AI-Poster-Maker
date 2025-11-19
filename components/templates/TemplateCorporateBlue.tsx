import React, { forwardRef } from 'react';
import type { PosterTextContent } from '../../types';

interface TemplateProps {
  imageSrc: string;
  textContent: PosterTextContent;
  isPlaceholder?: boolean;
  logoSrc?: string;
}

export const TemplateCorporateBlue = forwardRef<HTMLDivElement, TemplateProps>(({ imageSrc, textContent, isPlaceholder = false, logoSrc }, ref) => {
  const { headline, body, callToAction } = textContent;

  return (
    <div
      ref={ref}
      className={`w-full aspect-square bg-white font-sans rounded-none shadow-2xl overflow-hidden relative flex flex-col transition-all duration-500 ${isPlaceholder ? 'border-4 border-dashed border-gray-300' : ''}`}
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      {/* Image Section (Full Bleed) */}
      <div className="relative h-[65%] w-full overflow-hidden">
        <img 
            src={imageSrc} 
            alt="Poster content" 
            className={`w-full h-full object-cover transition-transform duration-700 ease-in-out ${isPlaceholder ? 'opacity-30' : 'opacity-100'}`}
        />
        {/* Gradient Overlay for text readability if needed */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/10"></div>
        
        {/* Floating Logo */}
        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm p-3 rounded shadow-md">
            {logoSrc && <img src={logoSrc} alt="Logo" className="h-8 w-auto object-contain"/>}
        </div>
      </div>

      {/* Content Section (Clean White Panel) */}
      <div className="relative h-[35%] bg-white p-6 md:p-8 flex flex-col justify-center">
          
          <div className="flex flex-col gap-2">
            <h1 className="text-lg md:text-xl font-bold text-[#0d244f] leading-snug tracking-tight">
                {headline}
            </h1>
            <div className="h-0.5 w-12 bg-green-500 my-1"></div>
            <p className="text-gray-500 text-xs md:text-sm font-medium leading-relaxed line-clamp-2">
                {body}
            </p>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
             <div className="flex flex-col">
                <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">Contact</span>
                <span className="text-[10px] text-[#0d244f] font-bold">+254 727-432-345</span>
             </div>
             <button className="bg-[#0d244f] text-white text-[10px] md:text-xs font-bold py-2 px-5 rounded hover:bg-blue-900 tracking-wide uppercase">
                {callToAction}
             </button>
          </div>
      </div>
    </div>
  );
});

TemplateCorporateBlue.displayName = 'TemplateCorporateBlue';