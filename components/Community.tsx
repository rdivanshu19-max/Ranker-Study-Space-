
import React, { useState, useRef } from 'react';
import { Post, Attachment, Reaction } from '../types';
import { geminiService } from '../services/geminiService';
import { useApp } from '../App';

const ABUSIVE_WORDS = ['stupid', 'idiot', 'moron', 'hate', 'kill', 'ugly']; // Simplified local filter

const INITIAL_POSTS: Post[] = [
  { 
    id: '1', 
    author: 'Sarah Jenkins', 
    avatar: 'https://picsum.photos/40/40?seed=1', 
    content: 'Anyone has notes for the Physics 101 lecture today? My laptop died midway. 💀', 
    timestamp: '2h ago', 
    likes: 12, 
    isOnline: true,
    reactions: [{ emoji: '📚', count: 5, hasReacted: false }, { emoji: '🔥', count: 2, hasReacted: true }],
    attachments: [{ type: 'image', url: 'https://picsum.photos/400/300?seed=physics', name: 'Board Image' }],
    replies: [
      { id: '1-1', author: 'Mark Z', avatar: 'https://picsum.photos/40/40?seed=mark', content: 'I have some rough sketches, will upload them soon!', timestamp: '1h ago', likes: 2 }
    ]
  },
  { 
    id: '2', 
    author: 'Lumina AI Assistant', 
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Lumina', 
    content: 'Hi Sarah! I noticed you are looking for Physics 101 notes. I recommend checking the "Intro to Quantum Mechanics" PDF in the Study Vault. It covers the core concepts from today\'s lecture! 📚✨', 
    timestamp: '1h ago', 
    likes: 5, 
    isAI: true, 
    isOnline: true,
    suggestedMaterials: ['Intro to Quantum Mechanics'] 
  },
];

const Community: React.FC = () => {
  const { user } = useApp();
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [newPostContent, setNewPostContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filterContent = (text: string) => {
    let cleanText = text;
    ABUSIVE_WORDS.forEach(word => {
      const regex = new RegExp(word, 'gi');
      cleanText = cleanText.replace(regex, '***');
    });
    return cleanText;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'document') => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAttachments([...attachments, { type, url, name: file.name }]);
    }
  };

  const addLink = () => {
    if (linkInput) {
      setAttachments([...attachments, { type: 'link', url: linkInput, name: linkInput }]);
      setLinkInput('');
      setShowLinkInput(false);
    }
  };

  const createPost = async () => {
    if (!newPostContent.trim() && attachments.length === 0) return;
    setLoading(true);

    const safety = await geminiService.checkSafety(newPostContent);
    if (!safety.isSafe) {
      alert(`Safety Alert: Your post contains language that violates our community guidelines. Reason: ${safety.reason}`);
      setLoading(false);
      return;
    }

    const cleanContent = filterContent(newPostContent);
    const newPost: Post = {
      id: Date.now().toString(),
      author: user.name,
      avatar: user.avatarUrl,
      content: cleanContent,
      timestamp: 'Just now',
      likes: 0,
      isOnline: true,
      attachments: attachments,
      reactions: [],
      replies: []
    };

    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    setNewPostContent('');
    setAttachments([]);

    try {
      const aiResponse = await geminiService.processForumPost(newPost.content);
      if (aiResponse.reply) {
        const aiP: Post = {
          id: (Date.now() + 1).toString(),
          author: 'Lumina AI Assistant',
          avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Lumina',
          content: aiResponse.reply,
          timestamp: 'Just now',
          likes: 0,
          isAI: true,
          isOnline: true,
          isFlagged: aiResponse.flagged,
          suggestedMaterials: aiResponse.suggestedMaterials
        };
        setPosts([aiP, ...updatedPosts]);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const submitReply = async (parentId: string) => {
    if (!replyContent.trim()) return;
    const cleanReply = filterContent(replyContent);
    
    const newReply: Post = {
      id: Date.now().toString(),
      author: user.name,
      avatar: user.avatarUrl,
      content: cleanReply,
      timestamp: 'Just now',
      likes: 0,
      isOnline: true
    };

    setPosts(posts.map(p => {
      if (p.id === parentId) {
        return { ...p, replies: [...(p.replies || []), newReply] };
      }
      return p;
    }));

    setReplyContent('');
    setReplyToId(null);
  };

  const toggleReaction = (postId: string, emoji: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        const reactions = p.reactions || [];
        const existing = reactions.find(r => r.emoji === emoji);
        if (existing) {
          return {
            ...p,
            reactions: reactions.map(r => r.emoji === emoji ? { ...r, count: r.hasReacted ? r.count - 1 : r.count + 1, hasReacted: !r.hasReacted } : r)
          };
        } else {
          return { ...p, reactions: [...reactions, { emoji, count: 1, hasReacted: true }] };
        }
      }
      return p;
    }));
  };

  const PostItem = ({ post, isReply = false }: { post: Post; isReply?: boolean }) => (
    <div className={`group bg-white ${isReply ? 'p-4 border-l-4 border-indigo-100 ml-4 mb-2' : 'p-8 rounded-[2.5rem] border border-slate-200 shadow-sm mb-6 hover:shadow-md'} transition-all animate-fadeIn relative`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img src={post.avatar} className={`w-12 h-12 rounded-2xl object-cover ${post.isAI ? 'ring-4 ring-indigo-100' : 'border border-slate-100'}`} alt={post.author} />
            {post.isOnline && <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>}
          </div>
          <div>
            <h4 className={`font-black tracking-tight flex items-center gap-2 ${post.isAI ? 'text-indigo-600' : 'text-slate-800'}`}>
              {post.author}
              {post.isAI && <span className="text-[8px] bg-indigo-600 text-white px-2 py-0.5 rounded-full">AI</span>}
            </h4>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{post.timestamp}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isReply && (
            <button onClick={() => setReplyToId(replyToId === post.id ? null : post.id)} className="text-slate-400 hover:text-indigo-600 text-xs font-bold transition-all">
              <i className="fas fa-reply mr-1"></i> Reply
            </button>
          )}
          <button className="text-slate-300 hover:text-slate-500 p-2"><i className="fas fa-ellipsis-h"></i></button>
        </div>
      </div>

      <div className={`prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium ${post.isAI ? 'italic' : ''}`}>
        {post.content}
      </div>

      {/* Attachments UI */}
      {post.attachments && post.attachments.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-3">
          {post.attachments.map((at, i) => (
            <div key={i} className="relative rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 group/at">
              {at.type === 'image' ? (
                <img src={at.url} className="w-full h-24 object-cover" />
              ) : at.type === 'video' ? (
                <div className="w-full h-24 flex items-center justify-center bg-slate-900 text-white">
                  <i className="fas fa-play"></i>
                </div>
              ) : (
                <div className="w-full h-24 flex items-center justify-center text-slate-400">
                  <i className={`fas ${at.type === 'link' ? 'fa-link' : 'fa-file-lines'} text-2xl`}></i>
                </div>
              )}
              <div className="p-2 bg-white/90 backdrop-blur-sm">
                <p className="text-[10px] font-bold truncate text-slate-600">{at.name || 'Attachment'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Suggested Materials (AI) */}
      {post.suggestedMaterials && (
        <div className="mt-4 flex flex-wrap gap-2">
          {post.suggestedMaterials.map((m, i) => (
            <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-indigo-100">
              <i className="fas fa-sparkles"></i> {m}
            </span>
          ))}
        </div>
      )}

      {/* Reactions UI */}
      <div className="mt-6 flex items-center gap-2">
        {(post.reactions || []).map((r, i) => (
          <button 
            key={i} 
            onClick={() => toggleReaction(post.id, r.emoji)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 border ${
              r.hasReacted ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-slate-300'
            }`}
          >
            <span>{r.emoji}</span>
            <span>{r.count}</span>
          </button>
        ))}
        <div className="relative group/emoji">
          <button className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-all">
            <i className="fas fa-plus text-[10px]"></i>
          </button>
          <div className="absolute bottom-full left-0 mb-2 p-2 bg-white rounded-2xl shadow-2xl border border-slate-100 hidden group-hover/emoji:flex gap-2 z-20">
            {['🔥', '📚', '💡', '🎉', '👏', '🧐'].map(e => (
              <button key={e} onClick={() => toggleReaction(post.id, e)} className="hover:scale-125 transition-transform">{e}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Reply Input */}
      {replyToId === post.id && (
        <div className="mt-6 pt-6 border-t border-slate-50 flex gap-3 animate-slideIn">
          <img src={user.avatarUrl} className="w-8 h-8 rounded-xl object-cover" alt="me" />
          <div className="flex-1 flex gap-2">
            <input 
              value={replyContent}
              onChange={e => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
              onKeyDown={e => e.key === 'Enter' && submitReply(post.id)}
            />
            <button onClick={() => submitReply(post.id)} className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
              <i className="fas fa-paper-plane text-xs"></i>
            </button>
          </div>
        </div>
      )}

      {/* Replies Thread */}
      {post.replies && post.replies.length > 0 && (
        <div className="mt-6 space-y-4">
          {post.replies.map(r => <PostItem key={r.id} post={r} isReply />)}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            Rankers Community <span className="bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-full">LIVE</span>
          </h2>
          <p className="text-slate-500 mt-1 font-medium italic flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            142 Students studying now
          </p>
        </div>
      </header>

      {/* Advanced Composer */}
      <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-xl space-y-6">
        <div className="flex gap-4">
          <img src={user.avatarUrl} className="w-14 h-14 rounded-2xl object-cover shadow-lg" alt="me" />
          <textarea 
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="What's on your mind? Share notes, links, or ask a question..."
            className="flex-1 bg-slate-50 p-6 rounded-3xl outline-none focus:ring-4 focus:ring-indigo-500/10 border-none resize-none h-32 text-slate-700 font-medium placeholder:text-slate-400"
          />
        </div>

        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-3 px-18 ml-18">
            {attachments.map((at, i) => (
              <div key={i} className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase flex items-center gap-2 border border-indigo-100">
                <i className={`fas ${at.type === 'link' ? 'fa-link' : at.type === 'image' ? 'fa-image' : 'fa-file'}`}></i>
                {at.name}
                <button onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))} className="hover:text-rose-500"><i className="fas fa-times"></i></button>
              </div>
            ))}
          </div>
        )}

        {showLinkInput && (
          <div className="flex gap-2 animate-fadeIn">
            <input 
              value={linkInput}
              onChange={e => setLinkInput(e.target.value)}
              placeholder="Enter URL (e.g. youtube.com/...)"
              className="flex-1 px-4 py-2 border rounded-xl"
            />
            <button onClick={addLink} className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold">Add</button>
          </div>
        )}

        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-3">
            <button onClick={() => fileInputRef.current?.click()} className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-lg transition-all"><i className="fas fa-image"></i></button>
            <button onClick={() => setShowLinkInput(!showLinkInput)} className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-lg transition-all"><i className="fas fa-link"></i></button>
            <button className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-lg transition-all"><i className="fas fa-video"></i></button>
            <input type="file" ref={fileInputRef} onChange={e => handleFileUpload(e, 'image')} className="hidden" />
          </div>
          <button 
            onClick={createPost}
            disabled={loading || (!newPostContent.trim() && attachments.length === 0)}
            className="px-10 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-3 shadow-2xl shadow-slate-200"
          >
            {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-paper-plane"></i>}
            Share Post
          </button>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-8">
        {posts.map(post => <PostItem key={post.id} post={post} />)}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideIn { animation: slideIn 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default Community;
