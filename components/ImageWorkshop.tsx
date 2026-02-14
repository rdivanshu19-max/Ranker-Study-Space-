
import React, { useState, useRef } from 'react';
import { geminiService } from '../services/geminiService';

const ImageWorkshop: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMimeType(file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setImage(result);
        setHistory([result]);
      };
      reader.readAsDataURL(file);
    }
  };

  const applyEdit = async () => {
    if (!image || !prompt) return;
    setLoading(true);
    try {
      const edited = await geminiService.editImage(image, mimeType, prompt);
      if (edited) {
        setImage(edited);
        setHistory([...history, edited]);
        setPrompt('');
      }
    } catch (err) {
      alert("Error applying edits. Ensure you have a valid API key.");
    }
    setLoading(false);
  };

  const undo = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop();
      setHistory(newHistory);
      setImage(newHistory[newHistory.length - 1]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 flex flex-col h-full">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">AI Creative Workshop</h2>
          <p className="text-slate-500">Edit study visuals or project graphics using natural language.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={undo}
            disabled={history.length <= 1}
            className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-30"
            title="Undo"
          >
            <i className="fas fa-undo"></i>
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm font-medium hover:bg-slate-50"
          >
            <i className="fas fa-image mr-2 text-indigo-500"></i> New Image
          </button>
          <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-[500px]">
        {/* Workspace */}
        <div className="lg:col-span-8 bg-slate-900 rounded-3xl overflow-hidden relative shadow-2xl flex items-center justify-center p-8 group">
          {image ? (
            <>
              <img src={image} className="max-h-full max-w-full object-contain rounded-lg shadow-2xl transition-transform duration-500 group-hover:scale-[1.01]" alt="Editing canvas" />
              {loading && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <i className="fas fa-magic absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-xl"></i>
                  </div>
                  <p className="font-bold tracking-widest uppercase text-sm animate-pulse">Gemini 2.5 is editing...</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center space-y-6 text-slate-500">
              <div className="w-32 h-32 border-2 border-dashed border-slate-700 rounded-3xl flex items-center justify-center mx-auto bg-slate-800/50">
                <i className="fas fa-cloud-upload-alt text-5xl"></i>
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-300">Start your creation</h4>
                <p className="text-slate-500 max-w-xs mx-auto mt-2 text-sm">Upload a diagram, notes, or any image to transform it with AI.</p>
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-900"
              >
                Upload File
              </button>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 flex flex-col">
          <div className="mb-8">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <i className="fas fa-terminal text-indigo-500 text-sm"></i>
              Edit Instructions
            </h3>
            <p className="text-sm text-slate-500 mt-1">Tell the AI how to transform this image.</p>
          </div>

          <div className="flex-1 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Suggestions</p>
              <div className="grid grid-cols-2 gap-2">
                {['Add a retro filter', 'Make it a sketch', 'Sharpen details', 'Change colors', 'Add a llama', 'Remove background'].map(suggest => (
                  <button 
                    key={suggest}
                    onClick={() => setPrompt(suggest)}
                    className="text-[10px] text-left p-3 border border-slate-100 rounded-xl hover:bg-slate-50 font-semibold text-slate-600 transition-all"
                  >
                    "{suggest}"
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Prompt</label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the changes you want..."
                className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 transition-all resize-none text-sm leading-relaxed"
              />
            </div>
          </div>

          <div className="pt-8">
            <button 
              onClick={applyEdit}
              disabled={loading || !image || !prompt}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-slate-200"
            >
              <i className="fas fa-wand-magic-sparkles"></i>
              Apply AI Magic
            </button>
            <p className="text-[10px] text-center text-slate-400 mt-4 leading-relaxed">
              Powered by <span className="text-indigo-500 font-bold">Gemini 2.5 Flash Image</span>. 
              Changes are non-destructive in history.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageWorkshop;
