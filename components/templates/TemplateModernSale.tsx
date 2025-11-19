import React, { forwardRef } from 'react';
import type { PosterTextContent } from '../../types';

interface TemplateProps {
  imageSrc: string;
  textContent: PosterTextContent;
  isPlaceholder?: boolean;
  logoSrc?: string;
}

export const TemplateModernSale = forwardRef<HTMLDivElement, TemplateProps>(({ imageSrc, textContent, isPlaceholder = false, logoSrc }, ref) => {
  const { headline, body, callToAction } = textContent;

  return (
    <div
      ref={ref}
      className={`w-full aspect-square bg-[#050505] font-sans rounded-none shadow-2xl overflow-hidden relative flex flex-col transition-all duration-500 ${isPlaceholder ? 'border-4 border-dashed border-gray-300' : ''}`}
      style={{ fontFamily: "'Roboto', sans-serif" }}
    >
        {/* Layout: Sidebar (35%) + Image (65%) */}
        <div className="flex h-full w-full">
            
            {/* Left Sidebar */}
            <div className="w-[38%] bg-[#050505] p-5 md:p-6 flex flex-col justify-between z-20 relative border-r border-white/5">
                <div>
                     {logoSrc && <img src={logoSrc} alt="Logo" className="h-6 w-auto opacity-80 mb-6"/>}
                     
                     {/* Vertical Line Accent */}
                     <div className="w-0.5 h-8 bg-[#f9a826] mb-4"></div>
                     
                     <h1 className="text-lg md:text-xl font-bold text-white leading-tight mb-3 tracking-normal">
                        {headline}
                    </h1>
                    <p className="text-gray-500 text-[10px] md:text-xs leading-relaxed font-light">
                        {body}
                    </p>
                </div>

                <div className="space-y-4">
                    <button className="group flex items-center gap-2 text-white text-[10px] font-bold tracking-widest uppercase hover:text-[#f9a826] transition-colors">
                        {callToAction} 
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </button>
                    <div className="text-[9px] text-gray-600 font-mono pt-3 border-t border-white/10">
                        INFO@SCEP.CO.KE
                    </div>
                </div>
            </div>

            {/* Right Image Area */}
            <div className="w-[62%] relative h-full overflow-hidden">
                <img 
                    src={imageSrc} 
                    alt="Poster" 
                    className={`w-full h-full object-cover ${isPlaceholder ? 'opacity-30' : 'opacity-100'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#050505]/80"></div>
            </div>
        </div>
    </div>
  );
});

TemplateModernSale.displayName = 'TemplateModernSale';