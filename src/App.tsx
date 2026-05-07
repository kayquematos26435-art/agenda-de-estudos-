/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Filter, 
  Moon, 
  Sun, 
  BookOpen, 
  Calendar, 
  Clock, 
  BarChart2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Priority = 'low' | 'medium' | 'high';

interface StudyTask {
  id: string;
  subject: string;
  topic: string;
  datetime: string;
  priority: Priority;
  completed: boolean;
  createdAt: number;
}

type FilterStatus = 'all' | 'pending' | 'completed';

// --- Components ---

const Badge = ({ priority }: { priority: Priority }) => {
  const styles = {
    low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    high: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
  };

  const labels = {
    low: 'Baixa',
    medium: 'Média',
    high: 'Alta',
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${styles[priority]}`}>
      {labels[priority]}
    </span>
  );
};

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [datetime, setDatetime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [filter, setFilter] = useState<FilterStatus>('all');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // --- Effects ---

  // Load from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('study-tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse tasks', e);
      }
    }

    // Auto theme check
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('study-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- Handlers ---

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !topic || !datetime) return;

    const newTask: StudyTask = {
      id: crypto.randomUUID(),
      subject,
      topic,
      datetime,
      priority,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
    setSubject('');
    setTopic('');
    setDatetime('');
    setPriority('medium');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // --- Computed ---

  const filteredTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter(t => !t.completed);
    if (filter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }, [tasks, filter]);

  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      pending: tasks.filter(t => !t.completed).length,
    };
  }, [tasks]);

  return (
    <div className="min-h-screen pb-12 transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-10 glass-card rounded-none border-t-0 border-x-0 px-4 py-4 mb-8">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-brand-primary p-2 rounded-lg text-white">
              <BookOpen size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary">
              SmartStudy
            </h1>
          </div>
          
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            {isDarkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-slate-600" />}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 space-y-6">
        
        {/* Progress Section */}
        <section className="glass-card p-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Seu Progresso</p>
              <h2 className="text-3xl font-bold">{progress}%</h2>
            </div>
            <div className="text-right flex gap-4 text-xs font-mono uppercase tracking-tight text-slate-400">
              <div>
                <span className="block text-slate-900 dark:text-slate-100 font-bold text-base">{stats.completed}</span>
                Concluídos
              </div>
              <div>
                <span className="block text-slate-900 dark:text-slate-100 font-bold text-base">{stats.pending}</span>
                Pendentes
              </div>
            </div>
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </section>

        <div className="grid md:grid-cols-[1fr,1.5fr] gap-6">
          {/* Form Section */}
          <aside className="space-y-6">
            <form onSubmit={addTask} className="glass-card p-6 space-y-4">
              <h3 className="font-bold flex items-center gap-2 mb-2">
                <Plus size={18} className="text-brand-primary" />
                Nova Tarefa
              </h3>
              
              <div>
                <label className="text-xs font-semibold mb-1 block text-slate-500 uppercase tracking-wide">Disciplina</label>
                <input 
                  type="text" 
                  placeholder="Ex: Matemática, Design..." 
                  className="input-field"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold mb-1 block text-slate-500 uppercase tracking-wide">O que estudar?</label>
                <input 
                  type="text" 
                  placeholder="Ex: Trigonometria, UX Research..." 
                  className="input-field"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-xs font-semibold mb-1 block text-slate-500 uppercase tracking-wide">Data e Hora</label>
                  <input 
                    type="datetime-local" 
                    className="input-field"
                    value={datetime}
                    onChange={(e) => setDatetime(e.target.value)}
                    required
                  />
                </div>
                
                <div>
                  <label className="text-xs font-semibold mb-1 block text-slate-500 uppercase tracking-wide">Prioridade</label>
                  <div className="flex gap-2 p-1 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                    {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md capitalize transition-all ${
                          priority === p 
                            ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-primary' 
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                        }`}
                      >
                        {p === 'low' ? 'Baixa' : p === 'medium' ? 'Média' : 'Alta'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-3 bg-brand-primary hover:bg-brand-primary/90 text-white font-bold rounded-xl shadow-lg shadow-brand-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                Adicionar Agenda
              </button>
            </form>
          </aside>

          {/* List Section */}
          <section className="space-y-4">
            {/* Filter Bar */}
            <div className="flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <BarChart2 size={18} className="text-brand-primary" />
                Minha Agenda
              </h3>
              
              <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-lg">
                {(['all', 'pending', 'completed'] as FilterStatus[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 text-[10px] uppercase font-bold tracking-widest rounded-md transition-all ${
                      filter === f 
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    {f === 'all' ? 'Tudo' : f === 'pending' ? 'Pendentes' : 'Concluídos'}
                  </button>
                ))}
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={task.id}
                      className={`glass-card p-4 flex gap-4 items-start group border-l-4 ${
                        task.completed 
                          ? 'opacity-60 border-l-slate-300 dark:border-l-slate-700' 
                          : task.priority === 'high' 
                            ? 'border-l-rose-500' 
                            : task.priority === 'medium' 
                              ? 'border-l-amber-500' 
                              : 'border-l-emerald-500'
                      }`}
                    >
                      <button 
                        onClick={() => toggleTask(task.id)}
                        className={`mt-1 transition-colors ${task.completed ? 'text-brand-primary' : 'text-slate-300 dark:text-slate-700 hover:text-brand-primary'}`}
                      >
                        {task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className={`font-bold truncate text-sm sm:text-base ${task.completed ? 'line-through text-slate-500' : ''}`}>
                            {task.subject}
                          </h4>
                          {!task.completed && <Badge priority={task.priority} />}
                        </div>
                        
                        <p className={`text-xs sm:text-sm line-clamp-1 mb-2 ${task.completed ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
                          {task.topic}
                        </p>
                        
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] sm:text-xs font-mono uppercase tracking-tight text-slate-400">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {new Date(task.datetime).toLocaleDateString('pt-BR')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {new Date(task.datetime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="p-2 opacity-0 group-hover:opacity-100 transition-all text-slate-400 hover:text-rose-500"
                        title="Excluir"
                      >
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-12 text-center text-slate-400"
                  >
                    <div className="flex justify-center mb-2">
                            <AlertCircle size={32} strokeWidth={1.5} />
                    </div>
                    <p className="text-sm">Nenhuma tarefa encontrada.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="max-w-4xl mx-auto px-4 mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] uppercase font-bold tracking-[0.2em] text-slate-400">
        <p>© 2026 SmartStudy - Foco nos resultados</p>
        <div className="flex gap-4">
          <span>Local Storage Enabled</span>
          <span>Mobile Ready</span>
        </div>
      </footer>
    </div>
  );
}
