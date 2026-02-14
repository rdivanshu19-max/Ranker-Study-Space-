
import React, { useState, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { GoogleGenAI } from '@google/genai';

const STYLE_PRESETS = [
  { id: 'none', label: 'No Style', icon: 'fa-ban', prompt: '' },
  { id: 'cinematic', label: 'Cinematic', icon: 'fa-film', prompt: 'cinematic lighting, high dynamic range, 8k resolution, professional photography' },
  { id: 'digital-art', label: 'Digital Art', icon: 'fa-palette', prompt: 'vibrant digital art, detailed, stylized, sharp edges' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: 'fa-bolt', prompt: 'cyberpunk aesthetic, neon lights, futuristic, rainy streets, glowing accents' },
  { id: 'sketch', label: 'Sketch', icon: 'fa-pencil', prompt: 'detailed pencil sketch, hand-drawn, charcoal, textured paper' },
  { id: '3d-render', label: '3D Render', icon: 'fa-cube', prompt: '3d render, unreal engine 5, octane render, photorealistic, highly detailed' },
];

const CreativeStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image' | 'video'>('image');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imageSize, setImageSize] = useState('1K');
  const [videoResolution, setVideoResolution] = useState('720p');
  const [selectedStyle, setSelectedStyle] = useState('none');
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorType, setErrorType] = useState<'none' | 'billing'>('none');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const getFullPrompt = () => {
    const style = STYLE_PRESETS.find(s => s.id === selectedStyle);
    return style && style.prompt ? `${prompt}, ${style.prompt}` : prompt;
  };

  const ensureApiKey = async () => {
    try {
      if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
        await window.aistudio.openSelectKey();
      }
    } catch (e) {
      console.error("Key selection failed", e);
    }
  };

  const handleApiError = async (err: any) => {
    const errMsg = err?.message || "";
    if (errMsg.includes("BILLING_REQUIRED") || errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED")) {
      setErrorType('billing');
      setStatusMessage('Access Denied: A billing-enabled API key is required.');
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
      }
    } else {
      setErrorType('none');
      setStatusMessage('An unexpected error occurred. Please try again.');
    }
  };

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGeneratedContent(null);
    setErrorType('none');
    setStatusMessage('Lumina Engine is rendering your vision...');
    
    try {
      if (imageSize === '2K' || imageSize === '4K') {
        await ensureApiKey();
      }
      
      const img = await geminiService.generateImagePro(getFullPrompt(), aspectRatio, imageSize);
      setGeneratedContent(img);
    } catch (err) {
      console.error(err);
      await handleApiError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateVideo = async () => {
    if ((!prompt.trim() && !uploadedImage) || isGenerating) return;
    setIsGenerating(true);
    setGeneratedContent(null);
    setErrorType('none');
    setStatusMessage('Veo 3 is initiating temporal synthesis...');
    
    try {
      await ensureApiKey();
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const videoConfig: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt: getFullPrompt() || 'A cinematic masterpiece with high visual fidelity.',
        config: {
          numberOfVideos: 1,
          resolution: videoResolution,
          aspectRatio: (aspectRatio === '16:9' || aspectRatio === '9:16') ? aspectRatio : '16:9'
        }
      };

      if (uploadedImage) {
        videoConfig.image = {
          imageBytes: uploadedImage.split(',')[1],
          mimeType: 'image/png'
        };
      }

      let op = await ai.models.generateVideos(videoConfig);
      
      const statusUpdates = [
        'Veo 3 is crafting your cinematic sequence...',
        'Calculating fluid dynamics and light transport...',
        'Applying style transfer and temporal smoothing...',
        'Performing 10-bit color grading...',
        'Finalizing your cinematic render...'
      ];
      let statusIdx = 0;

      const interval = setInterval(() => {
        statusIdx = (statusIdx + 1) % statusUpdates.length;
        setStatusMessage(statusUpdates[statusIdx]);
      }, 7000);

      while (!op.done) {
        await new Promise(r => setTimeout(r, 10000));
        op = await ai.operations.getVideosOperation({ operation: op });
      }
      
      clearInterval(interval);

      const uri = op.response?.generatedVideos?.[0]?.video?.uri;
      if (uri) {
        const resp = await fetch(`${uri}&key=${process.env.API_KEY}`);
        const blob = await resp.blob();
        setGeneratedContent(URL.createObjectURL(blob));
      } else {
        setStatusMessage('Generation finished but no content was received.');
      }
    } catch (err: any) {
      console.error(err);
      await handleApiError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fadeIn pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight">Creative Studio <span className="text-indigo-600">Pro</span></h2>
          <p className="text-slate-500 font-medium">Advanced generative tools for professional-grade assets.</p>
        </div>
        <div className="flex bg-slate-200/50 p-1.5 rounded-2xl border border-slate-200">
          <button 
            onClick={() => { setActiveTab('image'); setGeneratedContent(null); setErrorType('none'); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'image' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <i className="fas fa-image"></i> Image Engine
          </button>
          <button 
            onClick={() => { 
              setActiveTab('video'); 
              setGeneratedContent(null);
              setErrorType('none');
              if (aspectRatio !== '16:9' && aspectRatio !== '9:16') setAspectRatio('16:9');
            }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'video' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <i className="fas fa-clapperboard"></i> Video Animator
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[700px]">
        {/* Controls Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto max-h-[85vh] pr-2 custom-scrollbar">
          {/* Prompt Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-pen-nib"></i> Scene Description
            </h3>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeTab === 'image' ? "Describe the image you want to create..." : "Describe the motion and scene..."}
              className="w-full h-28 p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium resize-none placeholder:text-slate-400"
            />
          </div>

          {/* Style Presets */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-wand-magic-sparkles"></i> Style Preset
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {STYLE_PRESETS.map(style => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                    selectedStyle === style.id 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-600 shadow-sm' 
                      : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  <i className={`fas ${style.icon} text-lg mb-1`}></i>
                  <span className="text-[10px] font-bold">{style.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Technical Config */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <i className="fas fa-gears"></i> Technical Configuration
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase">Aspect Ratio</p>
                <div className="relative">
                  <select 
                    value={aspectRatio} 
                    onChange={(e) => setAspectRatio(e.target.value)}
                    className="w-full appearance-none p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:border-indigo-500"
                  >
                    {activeTab === 'image' ? (
                      <>
                        <option value="1:1">1:1 Square</option>
                        <option value="16:9">16:9 Landscape</option>
                        <option value="9:16">9:16 Portrait</option>
                        <option value="4:3">4:3 Standard</option>
                        <option value="3:4">3:4 Portrait</option>
                      </>
                    ) : (
                      <>
                        <option value="16:9">16:9 Landscape</option>
                        <option value="9:16">9:16 Portrait</option>
                      </>
                    )}
                  </select>
                  <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none"></i>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-500 uppercase">Resolution</p>
                <div className="relative">
                  <select 
                    value={activeTab === 'image' ? imageSize : videoResolution} 
                    onChange={(e) => activeTab === 'image' ? setImageSize(e.target.value) : setVideoResolution(e.target.value)}
                    className="w-full appearance-none p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer focus:border-indigo-500"
                  >
                    {activeTab === 'image' ? (
                      <>
                        <option value="1K">1K (Standard)</option>
                        <option value="2K">2K (High-Fi)</option>
                        <option value="4K">4K (Max-Fi)</option>
                      </>
                    ) : (
                      <>
                        <option value="720p">720p HD</option>
                        <option value="1080p">1080p FHD</option>
                      </>
                    )}
                  </select>
                  <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none"></i>
                </div>
              </div>
            </div>

            {/* Reference Upload */}
            <div className="space-y-2">
              <p className="text-[10px] font-black text-slate-500 uppercase">
                {activeTab === 'video' ? 'Keyframe Source (Optional)' : 'Image Prompting (Optional)'}
              </p>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-24 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/20 transition-all overflow-hidden"
              >
                {uploadedImage ? (
                  <div className="relative w-full h-full group">
                    <img src={uploadedImage} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-indigo-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <i className="fas fa-sync text-white text-sm"></i>
                    </div>
                  </div>
                ) : (
                  <>
                    <i className="fas fa-image text-lg text-slate-300 mb-1"></i>
                    <span className="text-[10px] font-bold text-slate-400">Click to upload base asset</span>
                  </>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
            </div>

            <button 
              onClick={activeTab === 'image' ? generateImage : generateVideo}
              disabled={isGenerating || (!prompt.trim() && !uploadedImage)}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-3"
            >
              {isGenerating ? <i className="fas fa-spinner fa-spin"></i> : <i className={`fas ${activeTab === 'image' ? 'fa-sparkles' : 'fa-play-circle'}`}></i>}
              {isGenerating ? 'Processing...' : activeTab === 'image' ? 'Initiate Engine' : 'Render Motion'}
            </button>
          </div>
        </div>

        {/* Viewport Area */}
        <div className="lg:col-span-8 bg-slate-900 rounded-[3rem] overflow-hidden flex items-center justify-center relative border-[12px] border-white shadow-2xl min-h-[500px] group/viewport">
          <div className="absolute top-6 left-8 z-10">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Studio Viewport</span>
            </div>
          </div>

          {isGenerating ? (
            <div className="text-center space-y-8 animate-pulse">
              <div className="relative mx-auto">
                <div className="w-20 h-20 border-[6px] border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
              <div className="max-w-md mx-auto px-6">
                <h4 className="text-xl font-black text-white tracking-tight">{statusMessage}</h4>
                <div className="mt-4 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 animate-[loading_2s_ease-in-out_infinite]"></div>
                </div>
              </div>
            </div>
          ) : generatedContent ? (
            <div className="w-full h-full flex items-center justify-center p-4">
              {activeTab === 'image' ? (
                <img src={generatedContent} className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl" />
              ) : (
                <video src={generatedContent} controls autoPlay loop className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl" />
              )}
              
              <div className="absolute bottom-10 right-10 flex gap-4 opacity-0 group-hover/viewport:opacity-100 transition-all duration-300 translate-y-4 group-hover/viewport:translate-y-0">
                <a 
                  href={generatedContent} 
                  download={`lumina-pro-${activeTab}.${activeTab === 'image' ? 'png' : 'mp4'}`} 
                  className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-2xl hover:bg-indigo-600 hover:text-white transition-all transform hover:scale-110 active:scale-95"
                >
                  <i className="fas fa-download text-lg"></i>
                </a>
                <button className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-2xl hover:bg-indigo-600 hover:text-white transition-all transform hover:scale-110 active:scale-95">
                  <i className="fas fa-share-nodes text-lg"></i>
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4 px-12">
              <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 transform transition-transform group-hover/viewport:rotate-12 group-hover/viewport:scale-110">
                <i className={`fas ${errorType === 'billing' ? 'fa-triangle-exclamation text-rose-500' : (activeTab === 'image' ? 'fa-image' : 'fa-clapperboard')} text-4xl text-white/20`}></i>
              </div>
              <h4 className={`text-2xl font-black tracking-tight ${errorType === 'billing' ? 'text-rose-400' : 'text-white'}`}>
                {errorType === 'billing' ? 'Billing Required' : 'System Ready'}
              </h4>
              <p className="text-slate-400 max-w-sm mx-auto text-sm leading-relaxed">
                {errorType === 'billing' 
                  ? "A paid API key from a billing-enabled GCP project is required to use Veo or high-resolution Imagen models." 
                  : `Configure your parameters on the left and initiate the engine to generate professional ${activeTab} assets.`}
              </p>
              {errorType === 'billing' && (
                <div className="flex flex-col gap-3 mt-4">
                  <button 
                    onClick={() => window.aistudio?.openSelectKey()}
                    className="px-8 py-3 bg-white text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-xl"
                  >
                    Select Paid API Key
                  </button>
                  <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    className="text-[10px] font-bold text-indigo-400 hover:underline uppercase tracking-widest"
                  >
                    Setup Billing Docs <i className="fas fa-external-link-alt ml-1"></i>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Grid Overlay Decoration */}
          <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>
      </div>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};

export default CreativeStudio;
