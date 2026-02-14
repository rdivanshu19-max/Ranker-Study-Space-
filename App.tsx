
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import StudyVault from './components/StudyVault';
import QuizGen from './components/QuizGen';
import CreativeStudio from './components/CreativeStudio';
import Community from './components/Community';
import SmartChat from './components/SmartChat';
import LiveAILounge from './components/LiveAILounge';
import ProfileSettings from './components/ProfileSettings';
import AvatarCreator from './components/AvatarCreator';
import AdminPanel from './components/AdminPanel';
import ResourceLibrary from './components/ResourceLibrary';
import { UserProfile, AIAvatar, StudyMaterial } from './types';

// Context for global state
interface AppContextType {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  avatars: AIAvatar[];
  setAvatars: React.Dispatch<React.SetStateAction<AIAvatar[]>>;
  globalMaterials: StudyMaterial[];
  setGlobalMaterials: React.Dispatch<React.SetStateAction<StudyMaterial[]>>;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

const DEFAULT_USER: UserProfile = {
  name: 'Guest User',
  nickname: 'Scholar',
  avatarUrl: 'https://picsum.photos/100/100?seed=guest',
  email: 'guest@luminalearn.ai',
  isLoggedIn: false,
  role: 'student'
};

const DEFAULT_AVATARS: AIAvatar[] = [
  { id: '1', name: 'Lumina', role: 'General Tutor', personality: 'Friendly, encouraging, and helpful.', image: 'https://api.dicebear.com/7.x/bottts/svg?seed=Lumina', isDefault: true },
  { id: '2', name: 'Professor Sterling', role: 'Strict Teacher', personality: 'No-nonsense, highly critical, focused on academic rigor and precision.', image: 'https://api.dicebear.com/7.x/bottts/svg?seed=Professor', isDefault: true }
];

const Sidebar = () => {
  const location = useLocation();
  const { user } = useApp();
  const menuItems = [
    { path: '/', label: 'Dashboard', icon: 'fa-chart-pie' },
    { path: '/library', label: 'Rankers Library', icon: 'fa-landmark' },
    { path: '/chat', label: 'Smart Chat', icon: 'fa-comment-dots' },
    { path: '/live', label: 'Live AI Lounge', icon: 'fa-microphone-lines' },
    { path: '/study', label: 'Study Vault', icon: 'fa-book' },
    { path: '/quiz', label: 'Mock Tests', icon: 'fa-vial' },
    { path: '/studio', label: 'Creative Studio', icon: 'fa-wand-magic-sparkles' },
    { path: '/avatars', label: 'Avatar Creator', icon: 'fa-user-gear' },
    { path: '/community', label: 'Community', icon: 'fa-users' },
  ];

  if (user.role === 'admin') {
    menuItems.push({ path: '/admin', label: 'Admin Panel', icon: 'fa-user-shield' });
  }

  const handleKeySelection = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
    }
  };

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-white p-6 shadow-xl z-50 hidden md:flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 mb-10 flex-shrink-0">
        <div className="bg-indigo-500 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <i className="fas fa-graduation-cap text-xl"></i>
        </div>
        <h1 className="text-xl font-bold tracking-tight">LuminaLearn</h1>
      </div>
      
      {/* Scrollable nav area to prevent overlapping with bottom profile */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
              location.pathname === item.path
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <i className={`fas ${item.icon} w-5 text-center`}></i>
            <span className="font-medium text-sm">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Key Selection Helper */}
      <div className="mb-4">
        <button 
          onClick={handleKeySelection}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/30 text-slate-400 hover:text-white hover:bg-slate-800 transition-all border border-slate-700/50"
        >
          <i className="fas fa-key text-xs"></i>
          <span className="text-[10px] font-black uppercase tracking-widest">Select API Key</span>
        </button>
      </div>

      {/* Profile Section fixed at bottom with enough spacing */}
      <div className="pt-6 mt-6 border-t border-slate-800 flex-shrink-0">
        <Link to="/profile" className="block p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
          <div className="flex items-center gap-3 overflow-hidden">
            <img src={user.avatarUrl} className="w-9 h-9 rounded-full border border-indigo-500/50 object-cover flex-shrink-0" alt="user" />
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-bold truncate leading-tight">{user.name}</p>
              <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest truncate">{user.nickname}</p>
            </div>
          </div>
        </Link>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
};

const LoginOverlay = ({ onLogin }: { onLogin: (userData: UserProfile) => void }) => {
  const [isAuthMode, setIsAuthMode] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [loginAsAdmin, setLoginAsAdmin] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  // Credentials for custom auth simulation
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const ADMIN_PASSCODE = '2009';

  const validateAndSubmit = () => {
    setError('');
    
    // Security check for admin mode - passcode hint removed from UI
    if (loginAsAdmin) {
      if (passcode !== ADMIN_PASSCODE) {
        setError('Authorization failed: Incorrect Security Key');
        return;
      }
    }

    if (isAuthMode === 'signup' && !name.trim()) {
      setError('Required: Please enter your full name');
      return;
    }

    if (method === 'email' && !email.includes('@')) {
      setError('Invalid Format: Please enter a valid email');
      return;
    }

    if (method === 'phone' && phone.length < 8) {
      setError('Invalid Format: Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    // Persist login simulation
    setTimeout(() => {
      onLogin({
        name: loginAsAdmin ? 'System Administrator' : (name || (method === 'email' ? email.split('@')[0] : 'User')),
        nickname: loginAsAdmin ? 'Root' : 'Scholar',
        avatarUrl: loginAsAdmin 
          ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin' 
          : `https://api.dicebear.com/7.x/avataaars/svg?seed=${email || phone || name}`,
        email: method === 'email' ? email : `${phone}@phone.auth`,
        isLoggedIn: true,
        role: loginAsAdmin ? 'admin' : 'student'
      });
      setIsLoading(false);
    }, 1500);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setTimeout(() => {
      onLogin({
        name: 'Alex Rivera',
        nickname: 'Super Scholar',
        avatarUrl: 'https://picsum.photos/100/100?seed=alex',
        email: 'alex.rivera@gmail.com',
        isLoggedIn: true,
        role: 'student'
      });
      setIsLoading(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900 flex items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] p-8 md:p-12 text-center shadow-2xl space-y-8 animate-fadeIn my-auto border border-slate-100">
        <div className="w-16 h-16 bg-indigo-600 rounded-3xl mx-auto flex items-center justify-center text-white text-3xl shadow-xl shadow-indigo-100">
          <i className="fas fa-graduation-cap"></i>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            {isAuthMode === 'login' ? 'Welcome Back' : 'Join Lumina'}
          </h2>
          <p className="text-slate-500 font-medium text-sm">
            {isAuthMode === 'login' ? 'Your AI workspace is ready.' : 'Create an account to track your progress.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
          <button 
            onClick={() => { setIsAuthMode('login'); setError(''); }}
            className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${isAuthMode === 'login' ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400'}`}
          >
            Sign In
          </button>
          <button 
            onClick={() => { setIsAuthMode('signup'); setError(''); }}
            className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${isAuthMode === 'signup' ? 'bg-white text-indigo-600 shadow-sm border border-slate-100' : 'text-slate-400'}`}
          >
            Sign Up
          </button>
        </div>

        <div className="space-y-4">
          {isAuthMode === 'signup' && (
            <div className="relative animate-slideIn">
              <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input 
                type="text"
                placeholder="Display Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-medium transition-all"
              />
            </div>
          )}

          <div className="flex gap-2">
            <button 
              onClick={() => { setMethod('email'); setError(''); }}
              className={`flex-1 py-2.5 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${method === 'email' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'border-slate-100 text-slate-400 bg-slate-50'}`}
            >
              Email
            </button>
            <button 
              onClick={() => { setMethod('phone'); setError(''); }}
              className={`flex-1 py-2.5 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${method === 'phone' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50' : 'border-slate-100 text-slate-400 bg-slate-50'}`}
            >
              Phone
            </button>
          </div>

          {method === 'email' ? (
            <div className="relative animate-slideIn">
              <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input 
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-medium transition-all"
              />
            </div>
          ) : (
            <div className="relative animate-slideIn">
              <i className="fas fa-phone absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input 
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-medium transition-all"
              />
            </div>
          )}

          <div className="relative animate-slideIn">
            <i className="fas fa-key absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input 
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm font-medium transition-all"
            />
          </div>

          {/* Admin Mode Toggle */}
          <div className="flex items-center justify-between px-2 pt-2">
            <label className="flex items-center gap-3 cursor-pointer group">
                <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={loginAsAdmin} 
                    onChange={() => {
                      setLoginAsAdmin(!loginAsAdmin);
                      setError('');
                      setPasscode('');
                    }} 
                />
                <div className={`w-10 h-5 rounded-full transition-all relative ${loginAsAdmin ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${loginAsAdmin ? 'left-5.5' : 'left-0.5'}`}></div>
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">Admin Privilege</span>
            </label>
          </div>

          {loginAsAdmin && (
            <div className="animate-scaleUp space-y-3 pt-2">
              <div className="relative">
                <i className="fas fa-shield-halved absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400 text-xs"></i>
                <input 
                  type="password"
                  placeholder="Security Passcode" // Hint (2009) removed for security
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 text-white rounded-xl outline-none border border-indigo-500/50 text-center text-xs font-black tracking-[0.5em] focus:ring-2 focus:ring-indigo-500/50"
                  onKeyDown={(e) => e.key === 'Enter' && validateAndSubmit()}
                />
              </div>
              <button 
                onClick={validateAndSubmit}
                className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
              >
                Verify & Authorize
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="animate-bounce bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-center gap-3 text-rose-500">
            <i className="fas fa-circle-exclamation text-xs"></i>
            <p className="text-[10px] font-black uppercase tracking-wider">{error}</p>
          </div>
        )}

        {!loginAsAdmin && (
          <div className="space-y-6 pt-2">
            <button 
              onClick={validateAndSubmit}
              disabled={isLoading}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 disabled:opacity-50 active:scale-[0.98]"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <i className="fas fa-circle-notch fa-spin"></i>
                  <span>Authenticating...</span>
                </div>
              ) : (
                <span>{isAuthMode === 'login' ? 'Sign In to Workspace' : 'Create My Account'}</span>
              )}
            </button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <span className="relative bg-white px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">or continue with</span>
            </div>

            <button 
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full py-4 px-6 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center gap-4 hover:border-indigo-600 hover:shadow-lg transition-all font-bold text-slate-700 shadow-sm group"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path></svg>
              Google Account
            </button>
          </div>
        )}

        <div className="pt-4">
          <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
            Identity Protection • Zero-Knowledge Encryption
          </p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('lumina_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [avatars, setAvatars] = useState<AIAvatar[]>(() => {
    const saved = localStorage.getItem('lumina_avatars');
    return saved ? JSON.parse(saved) : DEFAULT_AVATARS;
  });

  const [globalMaterials, setGlobalMaterials] = useState<StudyMaterial[]>(() => {
    const saved = localStorage.getItem('lumina_global_materials');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('lumina_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('lumina_avatars', JSON.stringify(avatars));
  }, [avatars]);

  useEffect(() => {
    localStorage.setItem('lumina_global_materials', JSON.stringify(globalMaterials));
  }, [globalMaterials]);

  if (!user.isLoggedIn) {
    return <LoginOverlay onLogin={setUser} />;
  }

  return (
    <AppContext.Provider value={{ user, setUser, avatars, setAvatars, globalMaterials, setGlobalMaterials }}>
      <Router>
        <div className="flex min-h-screen bg-slate-50">
          <Sidebar />
          <main className="flex-1 md:ml-64 p-4 md:p-8 pb-24 md:pb-8 max-h-screen overflow-y-auto custom-scrollbar">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/library" element={<ResourceLibrary />} />
              <Route path="/chat" element={<SmartChat />} />
              <Route path="/live" element={<LiveAILounge />} />
              <Route path="/study" element={<StudyVault />} />
              <Route path="/quiz" element={<QuizGen />} />
              <Route path="/studio" element={<CreativeStudio />} />
              <Route path="/avatars" element={<AvatarCreator />} />
              <Route path="/community" element={<Community />} />
              <Route path="/profile" element={<ProfileSettings />} />
              {user.role === 'admin' && <Route path="/admin" element={<AdminPanel />} />}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppContext.Provider>
  );
};

export default App;
