
import React, { useState, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { StudyMaterial, Flashcard } from '../types';

const StudyVault: React.FC = () => {
  const [materials, setMaterials] = useState<StudyMaterial[]>([
    { 
      id: '1', 
      name: 'Intro to Quantum Mechanics', 
      type: 'pdf', 
      category: 'Book',
      url: '#', 
      content: 'Quantum mechanics is a fundamental theory in physics...',
      uploadedAt: new Date().toLocaleDateString()
    },
    { 
      id: '2', 
      name: 'Anatomy Diagram', 
      type: 'image', 
      category: 'Resource',
      url: 'https://picsum.photos/800/600?seed=anatomy',
      uploadedAt: new Date().toLocaleDateString()
    },
  ]);
  const [selectedFile, setSelectedFile] = useState<StudyMaterial | null>(null);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'flashcards'>('chat');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.includes('pdf') ? 'pdf' : file.type.includes('video') ? 'video' : 'image';
      const newMaterial: StudyMaterial = {
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: type as any,
        category: 'Resource',
        url: URL.createObjectURL(file),
        content: `Extracted content for ${file.name}.`,
        uploadedAt: new Date().toLocaleDateString()
      };
      setMaterials(prev => [newMaterial, ...prev]);
    }
  };

  const handleDeleteMaterial = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Remove this file from your private vault?")) {
      setMaterials(prev => prev.filter(m => m.id !== id));
      if (selectedFile?.id === id) {
        setSelectedFile(null);
        setAnswer('');
      }
    }
  };

  const askAI = async () => {
    if (!selectedFile || !query) return;
    setLoading(true);
    try {
      let res = "";
      if (selectedFile.type === 'image') {
        const resp = await fetch(selectedFile.url);
        const blob = await resp.blob();
        const base64 = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve((r.result as string).split(',')[1]);
          r.readAsDataURL(blob);
        });
        res = await geminiService.analyzeImage(base64, blob.type, query);
      } else if (selectedFile.type === 'video') {
         res = "I am analyzing the video file for you. (Live video analysis requires streaming frames as per guidelines).";
      } else {
        res = await geminiService.analyzePDFContent(selectedFile.content || "", query);
      }
      setAnswer(res);
      setActiveTab('chat');
    } catch (err) {
      setAnswer("Failed to get an answer.");
    }
    setLoading(false);
  };

  const generateFlashcards = async () => {
    if (!selectedFile || !selectedFile.content) return;
    setIsGeneratingFlashcards(true);
    setFlashcards([]);
    try {
      const cards = await geminiService.generateFlashcards(selectedFile.content);
      setFlashcards(cards);
      setActiveTab('flashcards');
    } catch (err) { console.error(err); }
    setIsGeneratingFlashcards(false);
  };

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Study Vault</h2>
          <p className="text-slate-500">Private PDFs and images with AI understanding.</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-indigo-600 text-white px-6 py-2 rounded-xl shadow-lg hover:bg-indigo-700 transition-all font-semibold"
        >
          <i className="fas fa-upload mr-2"></i> Upload File
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.png,.jpg,.mp4" />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[550px]">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <input placeholder="Search files..." className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm" />
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-1">
            {materials.map(m => (
              <button
                key={m.id}
                onClick={() => { setSelectedFile(m); setAnswer(''); setActiveTab('chat'); }}
                className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all text-left group relative ${selectedFile?.id === m.id ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50'}`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${m.type === 'pdf' ? 'bg-red-100' : m.type === 'image' ? 'bg-blue-100' : 'bg-emerald-100'}`}>
                  <i className={`fas ${m.type === 'pdf' ? 'fa-file-pdf' : m.type === 'image' ? 'fa-image' : 'fa-film'}`}></i>
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-semibold text-sm truncate">{m.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">{m.type}</p>
                </div>
                <button 
                  onClick={(e) => handleDeleteMaterial(m.id, e)}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-100 text-slate-400 hover:text-rose-500 hover:shadow-sm transition-all opacity-0 group-hover:opacity-100 flex items-center justify-center"
                >
                  <i className="fas fa-trash-can text-xs"></i>
                </button>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col">
          {selectedFile ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {['chat', 'flashcards'].map((tab: any) => (
                    <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-1 rounded-lg text-xs font-bold ${activeTab === tab ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                      {tab === 'chat' ? 'AI Insights' : 'Flashcards'}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === 'chat' ? (
                <div className="flex-1 flex flex-col">
                  {selectedFile.type === 'image' && <img src={selectedFile.url} className="h-40 w-full object-cover rounded-xl mb-4" alt="preview" />}
                  <div className="flex-1 bg-slate-50 rounded-2xl p-6 overflow-y-auto mb-4 border border-slate-100">
                    {loading ? (
                      <div className="flex flex-col items-center justify-center h-full gap-4">
                        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm font-bold text-indigo-500 animate-pulse">Lumina Engine Processing...</span>
                      </div>
                    ) : answer || <p className="text-slate-400 text-center mt-20 italic">Ask anything about this {selectedFile.type}.</p>}
                  </div>
                  <div className="flex gap-2">
                    <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && askAI()} placeholder="What is this about?" className="flex-1 px-4 py-2 border rounded-xl" />
                    <button onClick={askAI} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-lg">Ask</button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
                  {isGeneratingFlashcards ? (
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                       <p className="font-bold text-slate-500">Synthesizing study materials...</p>
                    </div>
                  ) : flashcards.length > 0 ? (
                    <div className="w-full max-w-md p-10 bg-indigo-50 border-2 border-indigo-100 rounded-3xl">
                       <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs mb-4">Summary Points Generated</p>
                       <ul className="text-left space-y-3">
                         {flashcards.map((c, i) => (
                           <li key={i} className="text-sm text-slate-700 flex gap-2">
                             <span className="text-indigo-500 font-black">•</span> {c.term}: {c.definition}
                           </li>
                         ))}
                       </ul>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-400 text-3xl mb-4">
                        <i className="fas fa-brain"></i>
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">Generate Study Cards</h3>
                      <p className="text-slate-500 max-w-xs mx-auto text-sm">Convert the content of this file into summarized study points automatically.</p>
                      <button onClick={generateFlashcards} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-100 hover:scale-105 transition-transform">Initiate Synthesis</button>
                    </>
                  )}
                </div>
              )}
            </>
          ) : <div className="m-auto text-slate-300 font-bold flex flex-col items-center gap-4">
              <i className="fas fa-file-circle-question text-5xl opacity-20"></i>
              <span>Select a material to begin</span>
            </div>}
        </div>
      </div>
    </div>
  );
};

export default StudyVault;
