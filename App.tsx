import React, { useState, useRef, useCallback } from 'react';
import { toPng } from 'html-to-image';
import { ImageUploader } from './components/ImageUploader';
import { Loader } from './components/Loader';
import { editImage, generatePosterText } from './services/geminiService';
import { CameraIcon, DownloadIcon, SparklesIcon, TrashIcon } from './components/IconComponents';
import type { ImageFile, GeneratedContent } from './types';
import { logoBase64 } from './assets/logo';
import { TemplateCorporateBlue } from './components/templates/TemplateCorporateBlue';
import { TemplateVibrantCurves } from './components/templates/TemplateVibrantCurves';
import { TemplateModernSale } from './components/templates/TemplateModernSale';
import { TemplateBoldOrange } from './components/templates/TemplateBoldOrange';


export default function App() {
  const [step, setStep] = useState(1);
  const [description, setDescription] = useState('');
  const [baseImage, setBaseImage] = useState<ImageFile | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const posterRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  // New state for toggling preview templates
  const [previewIndex, setPreviewIndex] = useState(0);

  const templates = [
    { Component: TemplateCorporateBlue, name: "Corporate" },
    { Component: TemplateVibrantCurves, name: "Vibrant" },
    { Component: TemplateModernSale, name: "Modern" },
    { Component: TemplateBoldOrange, name: "Bold" },
  ];

  const handleImageUpload = (imageFile: ImageFile) => {
    setBaseImage(imageFile);
    setStep(3);
  };

  const handleGenerate = async () => {
    if (!baseImage || !editPrompt || !description) {
      setError('Please provide a description, an image, and an edit prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedContent(null);

    try {
      const [editedImage, posterTextContent] = await Promise.all([
        editImage(baseImage.base64, baseImage.type, editPrompt),
        generatePosterText(description),
      ]);
      
      setGeneratedContent({ image: editedImage, textContent: posterTextContent });
      posterRefs.current = []; // Reset refs for the new templates
      setStep(4);
    } catch (e: any) {
      console.error(e);
      if (e.message && e.message.includes("Cannot connect to the server")) {
          setError("CONNECTION ERROR: Cannot reach the backend server. Please make sure you have run 'npm start' inside the 'backend' folder.");
      } else {
          setError(e.message || 'Failed to generate poster content. Please check your prompt and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = useCallback((index: number, designName: string) => {
    if (posterRefs.current[index] === null) {
      return;
    }

    const element = posterRefs.current[index] as HTMLElement;
    
    toPng(element, { 
        cacheBust: true,
        quality: 1.0,
        pixelRatio: 2,
        skipFonts: true,
     })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `agri-poster-${designName.toLowerCase()}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      })
      .catch((err) => {
        console.error('Failed to download image:', err);
        setError('Could not download the poster image. Please try again.');
      });
  }, []);

  const handleStartOver = () => {
    setStep(1);
    setDescription('');
    setBaseImage(null);
    setEditPrompt('');
    setGeneratedContent(null);
    setError(null);
    setIsLoading(false);
    setPreviewIndex(0);
  };
  
  const posterImageSrc = baseImage ? `data:${baseImage.type};base64,${baseImage.base64}` : 'https://picsum.photos/seed/agri/1080/1080';
  const placeholderText = {
      headline: description ? `"${description.substring(0, 50)}..."` : "Your Catchy Headline",
      body: "This is where the main information or details about your announcement will appear after generation.",
      callToAction: "Learn More"
  };
  
  const StepIndicator = ({currentStep}: {currentStep: number}) => (
      <div className="mb-4 text-sm font-semibold text-gray-500 tracking-wide uppercase">
          Step {currentStep} of 4
      </div>
  );

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
            <div className="w-full max-w-lg mx-auto">
                <StepIndicator currentStep={1} />
                <h2 className="text-2xl font-poppins font-bold text-[#2c4c3b] mb-2">Describe Your Poster</h2>
                <p className="text-gray-600 mb-4">What is the main message? Think about crop health, new technology, or a market update.</p>
                <textarea
                    className="w-full p-3 bg-white/50 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-[#f9a826] focus:border-[#f9a826] transition"
                    rows={5}
                    placeholder="e.g., 'A poster announcing a workshop on sustainable farming practices for corn fields.'"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <button
                    onClick={() => setStep(2)}
                    disabled={!description}
                    className="mt-4 w-full bg-[#f9a826] text-[#2c4c3b] font-bold py-3 px-4 rounded-lg shadow-md hover:bg-yellow-500 disabled:bg-gray-400 disabled:text-gray-600 disabled:cursor-not-allowed transition-all duration-300 ease-in-out transform hover:scale-105"
                >
                    Next: Upload an Image
                </button>
            </div>
        );
      case 2:
        return (
            <div className="w-full max-w-lg mx-auto">
                 <StepIndicator currentStep={2} />
                 <h2 className="text-2xl font-poppins font-bold text-[#2c4c3b] mb-2">Upload a Base Image</h2>
                 <p className="text-gray-600 mb-4">Choose a high-quality photo. This could be a picture of a field, a crop, or farming equipment.</p>
                <ImageUploader onImageUpload={handleImageUpload} />
            </div>
        );
      case 3:
        return (
             <div className="w-full max-w-lg mx-auto">
                <StepIndicator currentStep={3} />
                <h2 className="text-2xl font-poppins font-bold text-[#2c4c3b] mb-2">Edit Your Image</h2>
                <p className="text-gray-600 mb-4">Describe how you want to change the image. Be creative!</p>
                <div className="mb-4">
                  <img src={`data:${baseImage?.type};base64,${baseImage?.base64}`} alt="Preview" className="rounded-lg shadow-md max-h-64 mx-auto" />
                </div>
                <textarea
                    className="w-full p-3 bg-white/50 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-[#f9a826] focus:border-[#f9a826] transition"
                    rows={3}
                    placeholder="e.g., 'Add a retro filter', 'Make the sky more dramatic', or 'Remove the person in the background'"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                />
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-poppins font-extrabold text-[#2c4c3b] tracking-tight">Scep Consulting Ltd AI auto poster maker</h1>
          <p className="mt-2 text-lg text-gray-500">Developed by Ovilgroup. All Right Reserved.</p>
        </header>

        {error && (
            <div className={`border px-4 py-3 rounded-lg relative mb-6 max-w-xl mx-auto ${error.includes("CONNECTION ERROR") ? 'bg-blue-100 border-blue-400 text-blue-800' : 'bg-red-100 border-red-400 text-red-700'}`} role="alert">
                <strong className="font-bold block mb-1">{error.includes("CONNECTION ERROR") ? "Backend Disconnected" : "Error"}</strong>
                <span className="block sm:inline">{error}</span>
                {error.includes("CONNECTION ERROR") && (
                    <div className="mt-2 text-sm bg-blue-200 p-2 rounded">
                        <p className="font-semibold">How to fix:</p>
                        <ol className="list-decimal pl-4 mt-1">
                            <li>Open a new terminal</li>
                            <li>Run: <code>cd backend</code></li>
                            <li>Run: <code>npm start</code></li>
                        </ol>
                    </div>
                )}
            </div>
        )}
        
        <main>
          {step < 4 && (
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
               <div className="bg-white/70 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-xl border border-white/20 w-full">
                 {renderStepContent()}
                 {step === 3 && (
                      <div className="mt-6 flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
                          <button
                              onClick={handleGenerate}
                              disabled={!editPrompt}
                              className="flex-1 w-full bg-[#f9a826] text-[#2c4c3b] font-bold py-3 px-4 rounded-lg shadow-md hover:bg-yellow-500 disabled:bg-gray-400 disabled:text-gray-600 disabled:cursor-not-allowed transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center gap-2"
                          >
                              <SparklesIcon /> Generate Posters
                          </button>
                          <button
                              onClick={() => { setBaseImage(null); setStep(2); }}
                              className="flex-1 w-full bg-transparent text-gray-700 font-bold py-3 px-4 rounded-lg border border-gray-400 hover:bg-gray-100/50 transition-colors flex items-center justify-center gap-2"
                          >
                             <CameraIcon /> Change Image
                          </button>
                      </div>
                 )}
               </div>
               <div className="w-full">
                  <h2 className="text-2xl font-poppins font-bold text-[#2c4c3b] mb-4 text-center lg:text-left">Live Preview</h2>
                  
                  {/* Template Selector Tabs */}
                  <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-4">
                    {templates.map((t, i) => (
                        <button 
                            key={t.name}
                            onClick={() => setPreviewIndex(i)}
                            className={`px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 shadow-sm ${previewIndex === i ? 'bg-[#2c4c3b] text-white ring-2 ring-[#f9a826] ring-offset-1' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                        >
                            {t.name}
                        </button>
                    ))}
                  </div>

                  <div className="sticky top-8 max-w-md mx-auto lg:mx-0">
                    {(() => {
                        const ActiveTemplate = templates[previewIndex].Component;
                        return (
                            <ActiveTemplate
                                imageSrc={posterImageSrc}
                                textContent={placeholderText}
                                isPlaceholder={!baseImage}
                                logoSrc={logoBase64}
                            />
                        );
                    })()}
                  </div>
               </div>
             </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-96">
             <Loader />
             <p className="text-gray-600 mt-4 text-center text-lg font-medium animate-pulse">Designing 4 unique variations for you...<br/>Applying professional styles...</p>
            </div>
          )}

          {step === 4 && !isLoading && generatedContent && (
            <div className="text-center">
              <h2 className="text-3xl font-poppins font-bold text-[#2c4c3b] mb-2">Your Designs are Ready!</h2>
              <p className="text-gray-500 mb-8">We've created 4 unique styles for your campaign. Choose your favorite.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                  {templates.map(({ Component, name }, index) => (
                    <div key={name} className="flex flex-col gap-4 items-center group">
                       <h3 className="text-xl font-poppins font-bold text-[#2c4c3b] group-hover:text-[#f9a826] transition-colors">{name} Design</h3>
                      <div className="w-full transition-transform duration-300 group-hover:scale-[1.02]">
                          <Component
                            ref={(el: HTMLDivElement | null) => { posterRefs.current[index] = el; }}
                            imageSrc={`data:${generatedContent.image.type};base64,${generatedContent.image.base64}`}
                            textContent={generatedContent.textContent}
                            logoSrc={logoBase64}
                          />
                      </div>
                      <button onClick={() => handleDownload(index, name)} className="w-full max-w-xs bg-[#2c4c3b] text-white font-bold py-2.5 px-4 rounded-lg shadow-md hover:bg-green-900 transition-all duration-300 ease-in-out transform hover:scale-105 flex items-center justify-center gap-2">
                         <DownloadIcon /> Download {name}
                      </button>
                    </div>
                  ))}
              </div>
               <button onClick={handleStartOver} className="bg-gray-700 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-gray-800 transition flex items-center justify-center gap-2 mx-auto">
                  <TrashIcon /> Create Another Poster
               </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}