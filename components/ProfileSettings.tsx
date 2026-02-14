
import React, { useState } from 'react';
import { useApp } from '../App';

const ProfileSettings: React.FC = () => {
  const { user, setUser } = useApp();
  const [formData, setFormData] = useState(user);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setUser({ ...formData, isLoggedIn: true });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleAvatarChange = () => {
    const seed = Math.floor(Math.random() * 1000);
    setFormData({ ...formData, avatarUrl: `https://picsum.photos/200/200?seed=${seed}` });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
      <header>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Profile Settings</h2>
        <p className="text-slate-500 font-medium">Customize your display identity and learning preferences.</p>
      </header>

      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-xl space-y-10">
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            <img 
              src={formData.avatarUrl} 
              className="w-32 h-32 rounded-full border-4 border-white shadow-2xl object-cover transition-transform group-hover:scale-105" 
              alt="avatar" 
            />
            <button 
              onClick={handleAvatarChange}
              className="absolute bottom-0 right-0 w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition-all border-4 border-white"
            >
              <i className="fas fa-camera"></i>
            </button>
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-slate-800">{formData.name}</h3>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">{formData.email}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Full Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Nickname</label>
              <input 
                type="text" 
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Learning Goal</label>
            <textarea 
              placeholder="e.g. Master Calculus by the end of this semester..."
              className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium resize-none" 
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-slate-50">
          <button 
            onClick={() => setUser({ ...user, isLoggedIn: false })}
            className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
          >
            Sign Out
          </button>
          <button 
            onClick={handleSave}
            className={`px-10 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700 flex items-center gap-2 ${isSaved ? 'bg-emerald-600 shadow-emerald-100' : ''}`}
          >
            {isSaved ? <><i className="fas fa-check"></i> Changes Saved</> : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
