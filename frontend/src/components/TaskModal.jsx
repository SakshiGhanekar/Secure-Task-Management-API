import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Clock, X, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CustomSelect = ({ value, onChange, options }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${isOpen ? 'z-50' : 'z-10'}`} ref={ref}>
      <div 
        className="glass-input w-full p-3 cursor-pointer flex justify-between items-center" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{value}</span>
        <ChevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-1 bg-gray-800 z-50 overflow-hidden shadow-2xl border border-white/20 rounded-xl"
          >
            {options.map(opt => (
              <div 
                key={opt} 
                className={`p-3 cursor-pointer hover:bg-primary hover:text-white transition-colors ${value === opt ? 'bg-primary/20 text-primary font-medium' : 'text-gray-200'}`}
                onClick={() => { onChange(opt); setIsOpen(false); }}
              >
                {opt}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TaskModal = ({ onClose, initialTask = null }) => {
  const [formData, setFormData] = useState({ 
    title: '', description: '', priority: 'Medium', status: 'Pending', 
    dueDate: '', estimatedHours: 0, estimatedMinutes: 0 
  });
  const [isTyping, setIsTyping] = useState(false);
  const [previewTime, setPreviewTime] = useState('');

  useEffect(() => {
    if (initialTask) {
      setFormData({
        title: initialTask.title,
        description: initialTask.description,
        priority: initialTask.priority,
        status: initialTask.status,
        dueDate: initialTask.dueDate ? new Date(initialTask.dueDate).toISOString().split('T')[0] : '',
        estimatedHours: initialTask.estimatedTime ? Math.floor(initialTask.estimatedTime / 3600) : 0,
        estimatedMinutes: initialTask.estimatedTime ? Math.floor((initialTask.estimatedTime % 3600) / 60) : 0,
      });
    }
  }, [initialTask]);

  // Live preview calculation
  useEffect(() => {
    const hrs = Number(formData.estimatedHours) || 0;
    const mins = Number(formData.estimatedMinutes) || 0;
    if (hrs > 0 || mins > 0) {
      setPreviewTime(`${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`);
    } else {
      setPreviewTime('');
    }
  }, [formData.estimatedHours, formData.estimatedMinutes]);

  const handleAIAutofill = () => {
    if (!formData.title || formData.title.trim().length < 3) {
      toast.error('Please enter a clear Title first!');
      return;
    }
    setIsTyping(true);
    const titleLower = formData.title.toLowerCase();
    let generatedText = '';
    
    if (titleLower.includes('bug') || titleLower.includes('fix') || titleLower.includes('error')) {
      generatedText = `Investigate and resolve the issues related to '${formData.title}'. Priority is to reproduce the bug, identify the root cause, and implement a robust fix.`;
    } else if (titleLower.includes('design') || titleLower.includes('ui')) {
      generatedText = `Build and refine the UI components for '${formData.title}'. Ensure the implementation strictly follows the design system and maintains responsiveness.`;
    } else {
      generatedText = `Focus on the execution and successful delivery of '${formData.title}'. Break down requirements, implement step-by-step, and ensure quality standards are met.`;
    }
    
    let currentText = '';
    let currentIndex = 0;
    const typeNextChar = () => {
      if (currentIndex < generatedText.length) {
        currentText += generatedText[currentIndex];
        setFormData(prev => ({ ...prev, description: currentText }));
        currentIndex++;
        setTimeout(typeNextChar, 15);
      } else {
        setIsTyping(false);
      }
    };
    typeNextChar();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (initialTask) {
        await api.put(`/tasks/${initialTask._id}`, formData);
        toast.success('Task updated successfully');
      } else {
        await api.post('/tasks', formData);
        toast.success('Task created successfully');
      }
      // Dispatch global event so Dashboard can refresh if it's mounted
      window.dispatchEvent(new Event('taskUpdated'));
      onClose();
    } catch (error) {
      toast.error(error.message || 'Action failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="glass-card w-full max-w-lg p-6 relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
          <X size={20} />
        </button>
        
        <h2 className="text-2xl font-bold text-white mb-6">{initialTask ? 'Edit Task' : 'New Task'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Title</label>
            <input required type="text" disabled={isTyping} className="glass-input w-full p-3" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm text-gray-400">Description</label>
              <button type="button" onClick={handleAIAutofill} disabled={isTyping} className="text-xs flex items-center gap-1 text-purple-400 hover:text-purple-300 disabled:opacity-50 transition-colors">
                <Sparkles size={12} /> AI Autofill
              </button>
            </div>
            <textarea required disabled={isTyping} className="glass-input w-full p-3 min-h-[100px]" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>
          <div className="relative z-50 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Status</label>
              <CustomSelect 
                value={formData.status} 
                onChange={val => setFormData({...formData, status: val})} 
                options={['Pending', 'In Progress', 'Completed']} 
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Priority</label>
              <CustomSelect 
                value={formData.priority} 
                onChange={val => setFormData({...formData, priority: val})} 
                options={['Low', 'Medium', 'High']} 
              />
            </div>
          </div>
          <div className="relative z-0 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Due Date</label>
              <input type="date" className="glass-input w-full p-3" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Estimated Time</label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <input type="number" min="0" className="glass-input w-full p-3 pr-8" value={formData.estimatedHours} onChange={e => setFormData({...formData, estimatedHours: e.target.value})} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">Hr</span>
                </div>
                <div className="flex-1 relative">
                  <input type="number" min="0" max="59" className="glass-input w-full p-3 pr-8" value={formData.estimatedMinutes} onChange={e => setFormData({...formData, estimatedMinutes: e.target.value})} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">Min</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Live Preview Countdown */}
          {previewTime && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="pt-2">
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Clock size={16} /> <span>Timer Preview</span>
                </div>
                <div className="text-xl font-mono text-green-400 font-bold tracking-wider">
                  {previewTime}
                </div>
              </div>
            </motion.div>
          )}
          
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" disabled={isTyping} onClick={onClose} className="px-4 py-2 text-gray-300 hover:text-white transition-colors disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isTyping} className="glass-button px-6 py-2 disabled:opacity-50">{initialTask ? 'Update Task' : 'Create Task'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default TaskModal;
