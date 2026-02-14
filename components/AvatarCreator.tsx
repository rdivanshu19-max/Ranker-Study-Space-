
import React, { useState } from 'react';
import { useApp } from '../App';
import { AIAvatar } from '../types';

const AvatarCreator: React.FC = () => {
  const { avatars, setAvatars } = useApp();
  const [isCreating, setIsCreating] = useState(false);
  const [newAvatar, setNewAvatar] = useState<Partial<AIAvatar>>({
    name: '',
    role: '',
    personality: '',
    image: 'https://api.dicebear.com/7.x/bottts/svg?seed=' + Date.now()
  });

  const handleSave = () => {
    if (!newAvatar.name || !newAvatar.role) return;
    const avatar: AIAvatar = {
      id: Date.now().toString(),
      name: newAvatar.name,
      role: newAvatar.role,
      personality: newAvatar.personality || `You are ${newAvatar.name}, a ${newAvatar.role}.`,
      image: newAvatar.image || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + Date.now(),
    };
    setAvatars([...avatars, avatar]);
    setIsCreating(false);
    setNewAvatar({ name: '', role: '', personality: '', image: '' });
  };

  const deleteAvatar = (id: string) => {
    if (avatars.find(a => a.id === id)?.isDefault) return;
    setAvatars(avatars.filter(a => a.id !== id));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Avatar Creator</h2>
          <p className="text-slate-500 font-medium">Build custom AI tutors with unique teaching styles.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <i className="fas fa-plus"></i> New Character
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {avatars.map(avatar => (
          <div key={avatar.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-all group flex flex-col items-center text-center">
            <div className="relative mb-6">
              <img src={avatar.image} className="w-24 h-24 rounded-3xl bg-slate-50 border border-slate-100 p-2 shadow-sm" alt={avatar.name} />
              {!avatar.isDefault && (
                <button 
                  onClick={() => deleteAvatar(avatar.id)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                >
                  <i className="fas fa-times text-xs"></i>
                </button>
              )}
            </div>
            <h4 className="text-xl font-bold text-slate-800">{avatar.name}</h4>
            <p className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-4">{avatar.role}</p>
            <p className="text-sm text-slate-500 italic line-clamp-2">"{avatar.personality}"</p>
          </div>
        ))}
      </div>

      {isCreating && (
        <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-scaleUp">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight text-center">New Learning Partner</h3>
            
            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="relative">
                  <img src={newAvatar.image} className="w-24 h-24 rounded-3xl bg-slate-50 border p-2" alt="preview" />
                  <button 
                    onClick={() => setNewAvatar({ ...newAvatar, image: `https://api.dicebear.com/7.x/bottts/svg?seed=${Date.now()}` })}
                    className="absolute -bottom-2 -right-2 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg"
                  >
                    <i className="fas fa-sync text-xs"></i>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <input 
                  placeholder="Character Name (e.g. Master Wu)"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  value={newAvatar.name}
                  onChange={e => setNewAvatar({ ...newAvatar, name: e.target.value })}
                />
                <input 
                  placeholder="Role (e.g. Math Sensei)"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                  value={newAvatar.role}
                  onChange={e => setNewAvatar({ ...newAvatar, role: e.target.value })}
                />
                <textarea 
                  placeholder="Personality Traits (e.g. Strict, uses many analogies, rewards correct answers with wisdom...)"
                  className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium resize-none"
                  value={newAvatar.personality}
                  onChange={e => setNewAvatar({ ...newAvatar, personality: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setIsCreating(false)}
                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                Create Avatar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvatarCreator;
