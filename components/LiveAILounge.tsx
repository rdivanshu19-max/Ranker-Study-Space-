
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';

const LiveAILounge: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const startSession = async () => {
    // Create new GoogleGenAI instance right before connecting
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
    const inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          setIsActive(true);
          const source = inputContext.createMediaStreamSource(stream);
          const processor = inputContext.createScriptProcessor(4096, 1, 1);
          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const int16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
            const base64 = encode(new Uint8Array(int16.buffer));
            // Send audio input using the resolved session promise
            sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
          };
          source.connect(processor);
          processor.connect(inputContext.destination);
        },
        onmessage: async (msg) => {
          const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioData && audioContextRef.current) {
            const ctx = audioContextRef.current;
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
            const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            // Handle cleanup on buffer end
            source.addEventListener('ended', () => {
              sourcesRef.current.delete(source);
            });
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
          }
          if (msg.serverContent?.interrupted) {
            sourcesRef.current.forEach(s => s.stop());
            sourcesRef.current.clear();
            nextStartTimeRef.current = 0;
          }
        },
        onclose: () => setIsActive(false),
        onerror: () => setIsActive(false),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
        systemInstruction: 'You are a friendly real-time tutor. Keep responses concise and natural.'
      }
    });
    sessionRef.current = await sessionPromise;
  };

  const stopSession = () => {
    sessionRef.current?.close();
    setIsActive(false);
  };

  // Encoding/Decoding helpers implemented as per guidelines
  function encode(bytes: Uint8Array) {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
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
    <div className="max-w-4xl mx-auto flex flex-col items-center justify-center h-[calc(100vh-160px)] space-y-12">
      <div className="relative">
        <div className={`w-48 h-48 rounded-full flex items-center justify-center transition-all duration-700 ${isActive ? 'bg-indigo-600 scale-110 shadow-[0_0_80px_rgba(79,70,229,0.4)]' : 'bg-slate-200'}`}>
          <i className={`fas fa-microphone-lines text-6xl ${isActive ? 'text-white' : 'text-slate-400'}`}></i>
          {isActive && (
            <>
              <div className="absolute inset-0 rounded-full border-4 border-indigo-400 animate-ping opacity-20"></div>
              <div className="absolute inset-[-20px] rounded-full border border-indigo-200 animate-pulse"></div>
            </>
          )}
        </div>
      </div>

      <div className="text-center space-y-4">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Real-time Voice Lounge</h2>
        <p className="text-slate-500 max-w-sm mx-auto font-medium">
          Experience low-latency, natural conversations with Gemini. Perfect for language practice or quick explanations.
        </p>
      </div>

      <button 
        onClick={isActive ? stopSession : startSession}
        className={`px-12 py-5 rounded-3xl font-black text-lg transition-all shadow-2xl flex items-center gap-4 ${
          isActive 
            ? 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600' 
            : 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700'
        }`}
      >
        <i className={`fas ${isActive ? 'fa-stop-circle' : 'fa-play-circle'}`}></i>
        {isActive ? 'Stop Session' : 'Start Conversation'}
      </button>

      {isActive && (
        <div className="flex gap-2">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`w-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:${i*0.1}s] h-8`}></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveAILounge;
