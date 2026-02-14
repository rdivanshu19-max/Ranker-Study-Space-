
import React, { useState } from 'react';
import { useApp } from '../App';
import { ResourceCategory } from '../types';

const ResourceLibrary: React.FC = () => {
  const { globalMaterials, setGlobalMaterials, user } = useApp();
  const [activeCategory, setActiveCategory] = useState<ResourceCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMaterials = globalMaterials.filter(m => {
    // Only show published materials to everyone
    const isPublished = m.isPublished !== false;
    const matchesCategory = activeCategory === 'All' || m.category === activeCategory;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase());
    return isPublished && matchesCategory && matchesSearch;
  });

  const handleUnpublish = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Move this file to 'Unpublished'? It will no longer be visible to students but will remain in the database.")) {
      setGlobalMaterials(prev => prev.map(m => 
        m.id === id ? { ...m, isPublished: false } : m
      ));
    }
  };

  const categories: (ResourceCategory | 'All')[] = ['All', 'Book', 'Test', 'Homework', 'Lecture', 'Resource'];

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-fadeIn pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight tracking-tighter">Rankers Library</h2>
            <p className="text-slate-500 font-medium">Authoritative learning resources published by Rankers instructors.</p>
        </div>
        <div className="flex-1 max-w-md relative">
            <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"></i>
            <input 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search resources..."
                className="w-full pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-[2rem] shadow-xl shadow-slate-100/50 outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
            />
        </div>
      </header>

      <div className="flex flex-wrap gap-3 overflow-x-auto pb-2 custom-scrollbar">
          {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                    activeCategory === cat 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100' 
                        : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'
                }`}
              >
                  {cat === 'All' ? 'Complete Library' : cat + 's'}
              </button>
          ))}
      </div>

      {filteredMaterials.length === 0 ? (
          <div className="py-32 text-center bg-white rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200 text-4xl">
                  <i className="fas fa-ghost"></i>
              </div>
              <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-800">No active resources</h3>
                  <p className="text-slate-400 font-medium">Refine your search or check back later.</p>
              </div>
          </div>
      ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredMaterials.map(m => (
                  <div key={m.id} className="group bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all duration-500 overflow-hidden flex flex-col relative">
                      {user.role === 'admin' && (
                        <button 
                          onClick={(e) => handleUnpublish(m.id, e)}
                          className="absolute top-4 left-4 z-10 w-10 h-10 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-rose-500 hover:text-white border border-rose-100"
                          title="Unpublish Resource"
                        >
                          <i className="fas fa-eye-slash text-xs"></i>
                        </button>
                      )}
                      
                      <div className="relative h-48 bg-slate-50 overflow-hidden flex items-center justify-center">
                          <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                              <i className={`fas ${m.category === 'Lecture' ? 'fa-play text-rose-500' : m.category === 'Test' ? 'fa-vial text-indigo-500' : 'fa-file-pdf text-amber-500'}`}></i>
                          </div>
                          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 shadow-sm">
                              {m.type}
                          </div>
                      </div>
                      <div className="p-8 flex-1 flex flex-col">
                          <div className="mb-4">
                              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-2">{m.category}</span>
                              <h4 className="text-lg font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">{m.name}</h4>
                          </div>
                          <p className="text-sm text-slate-500 line-clamp-2 mb-6 font-medium leading-relaxed">
                              {m.description || "Educational content verified for the Rankers learning track."}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.uploadedAt}</span>
                              <a 
                                href={m.url} 
                                target="_blank" 
                                rel="noreferrer"
                                className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-indigo-600 hover:scale-110 transition-all shadow-lg"
                              >
                                  <i className="fas fa-external-link-alt text-xs"></i>
                              </a>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};

export default ResourceLibrary;
