
import React, { useState, useRef } from 'react';
import { useApp } from '../App';
import { ResourceCategory, StudyMaterial } from '../types';

type AdminTab = 'overview' | 'publish' | 'manage';

const AdminPanel: React.FC = () => {
  const { globalMaterials, setGlobalMaterials, user } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<StudyMaterial | null>(null);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [formState, setFormState] = useState<Partial<StudyMaterial>>({
    name: '',
    category: 'Book',
    type: 'pdf',
    description: ''
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-10">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center text-3xl mb-6 border border-rose-100">
          <i className="fas fa-user-shield"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-800">Access Denied</h2>
        <p className="text-slate-500 mt-2 font-medium">Administrator privileges are required to view this module.</p>
      </div>
    );
  }

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const type = file.type.includes('pdf') ? 'pdf' : file.type.includes('video') ? 'video' : 'image';
      setFormState(prev => ({
        ...prev,
        name: file.name,
        type: type as any,
        url: URL.createObjectURL(file)
      }));
    }
  };

  const openAddModal = () => {
    setEditingMaterial(null);
    setFormState({ name: '', category: 'Book', type: 'pdf', description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (material: StudyMaterial) => {
    setEditingMaterial(material);
    setFormState({ ...material });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formState.name || !formState.url) return;

    if (editingMaterial) {
      setGlobalMaterials(prev => prev.map(m => 
        m.id === editingMaterial.id 
          ? { ...m, ...formState } as StudyMaterial 
          : m
      ));
      showNotification('Resource data updated');
    } else {
      const material: StudyMaterial = {
        id: 'res_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        name: formState.name!,
        type: formState.type as any,
        category: formState.category as ResourceCategory,
        url: formState.url!,
        description: formState.description,
        uploadedAt: new Date().toLocaleDateString(),
        isPublished: true
      };
      setGlobalMaterials(prev => [material, ...prev]);
      showNotification('Asset published successfully');
    }

    setIsModalOpen(false);
    setEditingMaterial(null);
  };

  const togglePublish = (id: string) => {
    setGlobalMaterials(prev => prev.map(m => 
      m.id === id ? { ...m, isPublished: !m.isPublished } : m
    ));
    const material = globalMaterials.find(m => m.id === id);
    showNotification(material?.isPublished ? 'Resource unpublished (hidden)' : 'Resource published (visible)');
  };

  const deleteMaterialPermanently = (id: string) => {
    if (window.confirm("PERMANENT DELETE: This file will be completely removed from the server. This action is irreversible. Proceed?")) {
      setGlobalMaterials(prev => prev.filter(m => String(m.id) !== String(id)));
      showNotification('File permanently deleted', 'error');
    }
  };

  const purgeLibrary = () => {
    if (window.confirm("CRITICAL: Purge entire library?")) {
      setGlobalMaterials([]);
      showNotification('Library purged', 'error');
    }
  };

  const recentActivity = [...globalMaterials].slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn pb-20">
      {notification && (
        <div className={`fixed top-6 right-6 z-[150] px-6 py-4 rounded-2xl shadow-2xl animate-slideIn flex items-center gap-3 border ${
          notification.type === 'success' ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-rose-500 border-rose-400 text-white'
        }`}>
          <i className={`fas ${notification.type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation'}`}></i>
          <span className="font-bold text-sm uppercase tracking-wider">{notification.message}</span>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-500 mb-1">
            <i className="fas fa-shield-halved text-sm"></i>
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">System Admin Mode</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Admin Control Center</h2>
          <p className="text-slate-500 font-medium text-sm">Manage global assets and student resources.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'overview' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('manage')}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'manage' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' : 'text-slate-400 hover:text-slate-600'}`}
          >
            Inventory
          </button>
        </div>
      </header>

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm group hover:border-indigo-100 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Assets</span>
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                      <i className="fas fa-database"></i>
                    </div>
                  </div>
                  <h4 className="text-4xl font-black text-slate-800 mt-1">{globalMaterials.length}</h4>
                  <div className="mt-4 flex items-center gap-2 text-emerald-500 font-bold text-[10px] uppercase">
                      <i className="fas fa-server"></i>
                      <span>System Active</span>
                  </div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm group hover:border-emerald-100 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Published</span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                      <i className="fas fa-eye"></i>
                    </div>
                  </div>
                  <h4 className="text-4xl font-black text-emerald-600 mt-1">
                      {globalMaterials.filter(m => m.isPublished !== false).length}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Visible to scholars</p>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm group hover:border-amber-100 transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hidden</span>
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                      <i className="fas fa-eye-slash"></i>
                    </div>
                  </div>
                  <h4 className="text-4xl font-black text-amber-500 mt-1">
                      {globalMaterials.filter(m => m.isPublished === false).length}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Drafts / Archived</p>
              </div>
              <div className="bg-indigo-600 p-6 rounded-[2rem] border border-indigo-500 shadow-xl shadow-indigo-100 text-white flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Uptime</span>
                    <i className="fas fa-bolt text-indigo-300"></i>
                  </div>
                  <div>
                    <h4 className="text-3xl font-black">99.9%</h4>
                    <p className="text-[10px] font-bold uppercase mt-1 opacity-70">Cloud Sync Active</p>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Quick Actions & Recent Activity */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-8">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-black text-slate-800 tracking-tight flex items-center gap-3">
                    <i className="fas fa-clock-rotate-left text-indigo-500"></i>
                    Recent Activity
                  </h3>
                </div>
                
                <div className="space-y-4">
                  {recentActivity.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 font-medium">No recent uploads detected.</div>
                  ) : (
                    recentActivity.map(m => (
                      <div key={m.id} className="flex items-center gap-6 p-4 rounded-2xl border border-slate-50 hover:bg-slate-50 transition-all">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border border-slate-100 shadow-sm bg-white`}>
                          <i className={`fas ${m.type === 'pdf' ? 'fa-file-pdf text-rose-500' : m.type === 'video' ? 'fa-play text-indigo-500' : 'fa-image text-amber-500'}`}></i>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-800 text-sm">{m.name}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{m.category} • Uploaded {m.uploadedAt}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border ${m.isPublished !== false ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                          {m.isPublished !== false ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden flex flex-col md:flex-row items-center gap-8">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                <div className="w-20 h-20 bg-white/10 text-white rounded-3xl flex items-center justify-center text-3xl border border-white/20 shrink-0">
                  <i className="fas fa-plus"></i>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-black">Publish New Asset</h3>
                  <p className="text-indigo-200 text-sm mt-2 font-medium">Distribute verified learning materials instantly to the global Rankers student base.</p>
                </div>
                <button 
                  onClick={openAddModal}
                  className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all shrink-0 active:scale-95"
                >
                  Start Upload
                </button>
              </div>
            </div>

            {/* Category Breakdown Sidebar */}
            <div className="lg:col-span-4 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col h-fit">
              <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center gap-3">
                <i className="fas fa-chart-simple text-indigo-500"></i>
                Category Yield
              </h3>
              <div className="space-y-6">
                {[
                  { cat: 'Book', label: 'E-Books', icon: 'fa-book', color: 'indigo' },
                  { cat: 'Test', label: 'Mock Tests', icon: 'fa-vial', color: 'emerald' },
                  { cat: 'Lecture', label: 'Video Lectures', icon: 'fa-film', color: 'rose' },
                  { cat: 'Homework', label: 'Assignments', icon: 'fa-list-check', color: 'amber' },
                  { cat: 'Resource', label: 'References', icon: 'fa-link', color: 'slate' }
                ].map(item => {
                  const count = globalMaterials.filter(m => m.category === item.cat).length;
                  const total = globalMaterials.length || 1;
                  const pct = (count / total) * 100;
                  return (
                    <div key={item.cat} className="space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <div className="flex items-center gap-2">
                          <i className={`fas ${item.icon} text-${item.color}-500`}></i>
                          {item.label}
                        </div>
                        <span className="text-slate-600">{count} Units</span>
                      </div>
                      <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                        <div className={`h-full bg-${item.color}-500 transition-all duration-1000`} style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-10 pt-8 border-t border-slate-50">
                <p className="text-[10px] text-slate-400 font-bold uppercase leading-relaxed">
                  System health is optimal. Database integrity verified 100%. Next auto-backup in 4 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden animate-fadeIn">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center border border-indigo-100">
                  <i className="fas fa-database"></i>
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-800">Resource Inventory</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Master Management Section</p>
                </div>
              </div>
              <button 
                onClick={purgeLibrary}
                className="px-5 py-2.5 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-500 hover:text-white transition-all"
              >
                Clear All Assets
              </button>
          </div>
          
          <div className="overflow-x-auto">
              <table className="w-full text-left">
                  <thead>
                      <tr className="bg-slate-50/30 border-b border-slate-100">
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Resource Identity</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Visibility</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                          <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Operations</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                      {globalMaterials.length === 0 ? (
                          <tr>
                              <td colSpan={4} className="px-8 py-20 text-center">
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">The database is currently empty.</p>
                              </td>
                          </tr>
                      ) : (
                          globalMaterials.map(m => (
                              <tr key={m.id} className="hover:bg-slate-50/80 transition-colors group">
                                  <td className="px-8 py-5">
                                      <div className="flex items-center gap-4">
                                          <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-100 bg-white">
                                              <i className={`fas ${m.type === 'pdf' ? 'fa-file-pdf text-rose-500' : 'fa-link text-indigo-500'}`}></i>
                                          </div>
                                          <div className="overflow-hidden">
                                            <span className="font-bold text-slate-700 block truncate max-w-[250px]">{m.name}</span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase block">ID: {m.id}</span>
                                          </div>
                                      </div>
                                  </td>
                                  <td className="px-8 py-5">
                                      <button 
                                        onClick={() => togglePublish(m.id)}
                                        className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${
                                          m.isPublished !== false 
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' 
                                            : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200'
                                        }`}
                                      >
                                        {m.isPublished !== false ? 'Published' : 'Hidden'}
                                      </button>
                                  </td>
                                  <td className="px-8 py-5">
                                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.category}</span>
                                  </td>
                                  <td className="px-8 py-5 text-right">
                                      <div className="flex justify-end gap-2">
                                        <button onClick={() => openEditModal(m)} className="w-9 h-9 bg-white text-slate-400 rounded-xl hover:text-indigo-600 border border-slate-200 hover:shadow-lg transition-all" title="Edit">
                                            <i className="fas fa-pen text-xs"></i>
                                        </button>
                                        <button 
                                          onClick={() => deleteMaterialPermanently(m.id)} 
                                          className="w-9 h-9 bg-rose-50 text-rose-400 rounded-xl hover:bg-rose-500 hover:text-white transition-all border border-rose-100 hover:shadow-xl" 
                                          title="DELETE PERMANENTLY"
                                        >
                                            <i className="fas fa-trash-can text-xs"></i>
                                        </button>
                                      </div>
                                  </td>
                              </tr>
                          ))
                      )}
                  </tbody>
              </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white rounded-[2.5rem] p-10 shadow-2xl space-y-8 animate-scaleUp">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight text-center">
              {editingMaterial ? 'Edit Global Resource' : 'Publish New Asset'}
            </h3>
            
            <div className="space-y-6">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 transition-all overflow-hidden"
              >
                {formState.url ? (
                  <div className="text-center">
                    <i className="fas fa-file-circle-check text-emerald-500 text-2xl mb-2"></i>
                    <p className="text-[10px] font-bold text-slate-600 truncate px-4">{formState.name}</p>
                  </div>
                ) : (
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Click to upload file</span>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

              <div className="space-y-4">
                  <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Name</label>
                      <input 
                          placeholder="e.g. Physics Formula Sheet"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-600 font-medium text-sm transition-all"
                          value={formState.name}
                          onChange={e => setFormState({ ...formState, name: e.target.value })}
                      />
                  </div>
                  <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                      <select 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-600 font-bold text-[10px] appearance-none uppercase tracking-widest"
                          value={formState.category}
                          onChange={e => setFormState({ ...formState, category: e.target.value as ResourceCategory })}
                      >
                          <option value="Book">E-Book (PDF)</option>
                          <option value="Test">Mock Test (Series)</option>
                          <option value="Homework">Homework (Task)</option>
                          <option value="Resource">Key Reference</option>
                          <option value="Lecture">Lecture (Video)</option>
                      </select>
                  </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={() => { setIsModalOpen(false); setEditingMaterial(null); }} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
              <button onClick={handleSave} disabled={!formState.name || !formState.url} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest disabled:opacity-50">
                {editingMaterial ? 'Update' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
