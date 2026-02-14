
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { useApp } from '../App';
import { AIAvatar } from '../types';

interface Message {
  role: 'user' | 'ai';
  content: string;
  isThinking?: boolean;
}

const SmartChat: React.FC = () => {
  const { avatars } = useApp();
  const [selectedAvatar, setSelectedAvatar] = useState<AIAvatar>(avatars[0]);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: `Hello! I'm ${avatars[0].name}, your ${avatars[0].role}. How can I assist your learning today?` }
  ]);
  const [input, setInput] = useState('');
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      let response = "";
      const systemPrompt = `You are ${selectedAvatar.name}, acting in the role of a ${selectedAvatar.role}. Your personality is: ${selectedAvatar.personality}. Maintain this character at all times.`;
      
      if (isThinkingMode) {
        response = await geminiService.getDeepThinkingResponse(userMsg, systemPrompt);
      } else {
        response = await geminiService.getQuickResponse(userMsg, systemPrompt);
      }
      setMessages(prev => [...prev, { role: 'ai', content: response, isThinking: isThinkingMode }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I encountered an error processing that." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          const transcription = await geminiService.transcribeAudio(base64, 'audio/webm');
          setInput(prev => prev + " " + transcription);
        };
      };
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error", err);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const playTTS = async (text: string) => {
    const base64Audio = await geminiService.textToSpeech(text);
    if (base64Audio) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
      const buffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    }
  };

  function decode(base64: string) {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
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

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-160px)] flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between bg-slate-50/50 gap-4">
        <div className="flex items-center gap-3">
          <img src={selectedAvatar.image} className="w-12 h-12 rounded-2xl bg-white border shadow-sm p-1" alt="avatar" />
          <div>
            <h2 className="font-black text-slate-800">{selectedAvatar.name}</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedAvatar.role}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <select 
              value={selectedAvatar.id}
              onChange={(e) => {
                const av = avatars.find(a => a.id === e.target.value);
                if (av) {
                  setSelectedAvatar(av);
                  setMessages([{ role: 'ai', content: `Switched to ${av.name}. I am now your ${av.role}.` }]);
                }
              }}
              className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2 pr-10 text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            >
              {avatars.map(av => (
                <option key={av.id} value={av.id}>{av.name}</option>
              ))}
            </select>
            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none"></i>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <span className="text-[10px] font-bold text-slate-500 uppercase">Deep Thinking</span>
            <button 
              onClick={() => setIsThinkingMode(!isThinkingMode)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${isThinkingMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
            >
              <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${isThinkingMode ? 'translate-x-5' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl relative group ${
              msg.role === 'user' 
                ? 'bg-slate-900 text-white rounded-tr-none' 
                : 'bg-slate-100 text-slate-800 rounded-tl-none'
            }`}>
              {msg.isThinking && (
                <div className="mb-2 flex items-center gap-2 text-[10px] font-black text-indigo-500 uppercase tracking-widest">
                  <i className="fas fa-microchip animate-pulse"></i> Deep Analysis
                </div>
              )}
              <p className="text-sm leading-relaxed">{msg.content}</p>
              {msg.role === 'ai' && (
                <button 
                  onClick={() => playTTS(msg.content)}
                  className="absolute -right-10 top-0 text-slate-300 hover:text-indigo-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <i className="fas fa-volume-high"></i>
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {selectedAvatar.name} is typing...
              </span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-6 border-t border-slate-100 bg-slate-50/50">
        <div className="flex gap-3">
          <button 
            onMouseDown={startRecording}
            onMouseUp={stopRecording}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              isRecording ? 'bg-rose-500 text-white animate-pulse scale-110 shadow-lg shadow-rose-200' : 'bg-white border border-slate-200 text-slate-400 hover:text-indigo-600'
            }`}
          >
            <i className="fas fa-microphone"></i>
          </button>
          <div className="flex-1 relative">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={`Message ${selectedAvatar.name}...`}
              className="w-full h-12 pl-4 pr-12 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm font-medium"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-2 w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg shadow-indigo-100"
            >
              <i className="fas fa-arrow-up text-xs"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartChat;
