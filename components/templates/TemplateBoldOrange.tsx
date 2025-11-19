import React, { forwardRef } from 'react';
import type { PosterTextContent } from '../../types';

interface TemplateProps {
  imageSrc: string;
  textContent: PosterTextContent;
  isPlaceholder?: boolean;
  logoSrc?: string;
}

export const TemplateBoldOrange = forwardRef<HTMLDivElement, TemplateProps>(({ imageSrc, textContent, isPlaceholder = false, logoSrc }, ref) => {
  const { headline, body, callToAction } = textContent;

  return (
    <div
      ref={ref}
      className={`w-full aspect-square bg-[#ebebeb] font-sans rounded-none shadow-2xl overflow-hidden relative flex flex-col transition-all duration-500 ${isPlaceholder ? 'border-4 border-dashed border-gray-300' : ''}`}
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
        <div className="h-full w-full p-4 flex flex-col">
            
            {/* Main Card */}
            <div className="relative flex-grow bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col overflow-hidden">
                
                {/* Header Bar */}
                <div className="h-12 border-b-2 border-black flex items-center justify-between px-3 bg-white">
                     {logoSrc && <img src={logoSrc} alt="Logo" className="h-6 w-auto"/>}
                     <div className="flex gap-1.5">
                         <div className="w-2.5 h-2.5 rounded-full bg-black"></div>
                         <div className="w-2.5 h-2.5 rounded-full border border-black"></div>
                     </div>
                </div>

                {/* Image Area */}
                <div className="relative flex-grow overflow-hidden">
                    <img 
                        src={imageSrc} 
                        alt="Poster" 
                        className={`w-full h-full object-cover ${isPlaceholder ? 'opacity-30' : 'opacity-100'}`}
                    />
                    
                    {/* Floating Text Badge */}
                    <div className="absolute bottom-4 left-4 right-4 bg-white border-2 border-black p-3 shadow-[3px_3px_0px_0px_#f97316]">
                        <h1 className="text-lg md:text-xl font-black text-black leading-none mb-1">
                            {headline}
                        </h1>
                        <p className="text-xs font-medium text-gray-600 line-clamp-2">
                            {body}
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer Bar */}
            <div className="mt-3 flex justify-between items-center">
                <div className="text-[10px] font-bold bg-black text-white px-2 py-1">
                    SCEP.CO.KE
                </div>
                <button className="bg-[#f97316] border-2 border-black text-black text-xs font-bold py-2 px-6 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none transition-all uppercase">
                    {callToAction}
                </button>
            </div>
        </div>
    </div>
  );
});

TemplateBoldOrange.displayName = 'TemplateBoldOrange';