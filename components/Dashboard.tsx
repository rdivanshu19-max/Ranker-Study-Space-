
import React, { useState } from 'react';
import { Task } from '../types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  PieChart, Pie, Cell 
} from 'recharts';

const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Calculus Assignment #4', completed: false, dueDate: '2023-10-27', priority: 'High' },
  { id: '2', title: 'Biology Quiz Prep', completed: true, dueDate: '2023-10-25', priority: 'Medium' },
  { id: '3', title: 'World History Reading', completed: false, dueDate: '2023-10-28', priority: 'Low' },
  { id: '4', title: 'Python Project Setup', completed: false, dueDate: '2023-10-30', priority: 'High' },
];

const TREND_DATA = [
  { day: '1', score: 65 }, { day: '5', score: 62 }, { day: '10', score: 78 },
  { day: '15', score: 72 }, { day: '20', score: 85 }, { day: '25', score: 82 },
  { day: '30', score: 91 },
];

const TOPIC_BREAKDOWN = [
  { subject: 'Math', A: 120, fullMark: 150 },
  { subject: 'Biology', A: 98, fullMark: 150 },
  { subject: 'Physics', A: 86, fullMark: 150 },
  { subject: 'CS', A: 140, fullMark: 150 },
  { subject: 'History', A: 110, fullMark: 150 },
];

const COMPLETION_DATA = [
  { name: 'Completed', value: 75 },
  { name: 'Pending', value: 25 },
];
const COLORS = ['#6366f1', '#e2e8f0'];

const Dashboard: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Student Performance Hub</h2>
          <p className="text-slate-500 mt-2 flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-time analytics updated 2 minutes ago
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <img key={i} src={`https://picsum.photos/32/32?seed=${i+10}`} className="w-8 h-8 rounded-full border-2 border-white" alt="avatar" />
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">+12</div>
          </div>
          <button className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all font-bold">
            Generate Report
          </button>
        </div>
      </header>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Overall Score', val: '88%', icon: 'fa-star', color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Mock Test Trend', val: '+12.5%', icon: 'fa-arrow-trend-up', color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Homework Status', val: '12/16', icon: 'fa-list-check', color: 'text-indigo-500', bg: 'bg-indigo-50' },
          { label: 'Video Lecture Time', val: '24.5h', icon: 'fa-circle-play', color: 'text-rose-500', bg: 'bg-rose-50' },
        ].map((m, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 transition-transform hover:scale-[1.02]">
            <div className={`${m.bg} ${m.color} w-12 h-12 rounded-xl flex items-center justify-center text-lg`}>
              <i className={`fas ${m.icon}`}></i>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{m.label}</p>
              <h4 className="text-2xl font-black text-slate-800">{m.val}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Score Trend Chart */}
        <div className="lg:col-span-8 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800">Mock Test Score Trends</h3>
            <select className="bg-slate-50 border-none rounded-lg px-3 py-1.5 text-xs font-bold text-slate-500 outline-none">
              <option>Last 30 Days</option>
              <option>Last 3 Months</option>
            </select>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_DATA}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Topic Breakdown Radar */}
        <div className="lg:col-span-4 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-xl font-bold text-slate-800 mb-8">Skill Breakdown</h3>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={TOPIC_BREAKDOWN}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar name="Student" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="p-4 bg-slate-50 rounded-2xl text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Top Strength</p>
              <p className="text-sm font-black text-indigo-600">Computer Science</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Growth Area</p>
              <p className="text-sm font-black text-rose-500">Physics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Homework Status */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-800">Homework & Goals</h3>
            <button className="text-indigo-600 text-sm font-bold flex items-center gap-2">
              Add Task <i className="fas fa-plus"></i>
            </button>
          </div>
          <div className="space-y-4">
            {tasks.map(task => (
              <div key={task.id} className="flex items-center gap-6 p-4 rounded-2xl border border-slate-50 hover:border-indigo-100 hover:bg-indigo-50/20 transition-all group">
                <button 
                  onClick={() => toggleTask(task.id)}
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                    task.completed ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-200 bg-white'
                  }`}
                >
                  {task.completed && <i className="fas fa-check text-xs"></i>}
                </button>
                <div className="flex-1">
                  <h4 className={`font-bold text-sm ${task.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                    {task.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5 tracking-wider">{task.dueDate} • {task.priority}</p>
                </div>
                <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="text-slate-300 hover:text-indigo-600"><i className="fas fa-pen text-sm"></i></button>
                  <button className="text-slate-300 hover:text-rose-600"><i className="fas fa-trash text-sm"></i></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course Completion Pie */}
        <div className="lg:col-span-5 bg-indigo-900 p-8 rounded-3xl shadow-xl shadow-indigo-200 text-white flex flex-col justify-between overflow-hidden relative">
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Quarterly Milestone</h3>
            <p className="text-indigo-200 text-sm">You are almost there! 4 more assignments to reach Level 13.</p>
          </div>
          
          <div className="h-[240px] relative z-10 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={COMPLETION_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {COMPLETION_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#818cf8' : 'rgba(255,255,255,0.1)'} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <p className="text-3xl font-black">75%</p>
              <p className="text-[10px] font-bold text-indigo-300 uppercase">Progress</p>
            </div>
          </div>

          <div className="relative z-10 pt-4 flex gap-4">
            <button className="flex-1 py-3 bg-white text-indigo-900 rounded-xl font-black text-sm hover:bg-indigo-50 transition-all">
              Resume Learning
            </button>
            <button className="w-12 h-12 flex items-center justify-center bg-white/10 rounded-xl hover:bg-white/20 transition-all">
              <i className="fas fa-share-nodes"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
