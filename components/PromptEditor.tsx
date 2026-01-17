import React, { useState, useEffect } from 'react';
import { Prompt, PromptFormData } from '../types';
import { X, Layers, Clock, RotateCcw, Download } from './Icons';
import { exportPrompt } from '../utils/exportUtils';

interface PromptEditorProps {
  prompt?: Prompt; // If undefined, we are in create mode
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: PromptFormData) => void;
  onDelete: (id: string) => void;
  onRestore: (promptId: string, version: any) => void;
}

const MODELS = ['GPT', 'Claude', 'Gemini', 'Midjourney', 'Nanobanana', 'Custom', 'Grok'];

const PromptEditor: React.FC<PromptEditorProps> = ({ prompt, isOpen, onClose, onSave, onDelete, onRestore }) => {
  const [formData, setFormData] = useState<PromptFormData>({
    title: '',
    content: '',
    model: 'GPT-4',
    tags: [],
    note: ''
  });
  const [tagInput, setTagInput] = useState('');
  const [activeTab, setActiveTab] = useState<'edit' | 'history'>('edit');

  useEffect(() => {
    if (prompt) {
      setFormData({
        title: prompt.title,
        content: prompt.currentVersionContent,
        model: prompt.model,
        tags: prompt.tags,
        note: ''
      });
      setActiveTab('edit');
    } else {
      // Reset for create mode
      setFormData({
        title: '',
        content: '',
        model: 'GPT-4',
        tags: [],
        note: ''
      });
    }
  }, [prompt, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim();
      if (val && !formData.tags.includes(val)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, val] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-3xl h-[85vh] flex flex-col shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {prompt ? 'Edit Prompt' : 'Create New Prompt'}
            </h2>
            {prompt && <p className="text-xs text-gray-500 mt-1">ID: {prompt.id}</p>}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Tabs (Only if editing) */}
        {prompt && (
          <div className="flex border-b border-gray-100 dark:border-gray-700 px-6">
            <button
              onClick={() => setActiveTab('edit')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'edit'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              Editor
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'history'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Clock size={16} /> History ({prompt.history.length})
            </button>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'edit' ? (
            <form id="prompt-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="e.g., SEO Blog Post Generator"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Model</label>
                  <select
                    value={formData.model}
                    onChange={e => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                  >
                    {MODELS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Prompt Content 
                  <span className="text-xs font-normal text-gray-500 ml-2">(Use {'{{variable}}'} for placeholders)</span>
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                  rows={10}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all font-mono text-sm leading-relaxed"
                  placeholder="Act as a senior copywriter..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tags</label>
                <div className="flex flex-wrap gap-2 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 focus-within:ring-2 focus-within:ring-primary-500 transition-all">
                  {formData.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-sm bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 px-2 py-1 rounded-md">
                      #{tag}
                      <button type="button" onClick={() => removeTag(tag)} className="hover:text-primary-900 dark:hover:text-primary-100">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    className="flex-1 bg-transparent outline-none min-w-[120px] text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="Type and press Enter..."
                  />
                </div>
              </div>

              {prompt && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Version Note (Optional)</label>
                  <input
                    type="text"
                    value={formData.note}
                    onChange={e => setFormData({ ...formData, note: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                    placeholder="What changed in this version?"
                  />
                </div>
              )}
            </form>
          ) : (
            <div className="space-y-4">
               {prompt?.history.map((version) => (
                 <div key={version.versionNumber} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white">v{version.versionNumber}.0</span>
                        <span className="text-xs text-gray-500">{new Date(version.timestamp).toLocaleString()}</span>
                      </div>
                      <button 
                        onClick={() => {
                          if(confirm('Restore this version? It will become the latest version.')) {
                            onRestore(prompt.id, version);
                            onClose();
                          }
                        }}
                        className="text-xs flex items-center gap-1 text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
                      >
                        <RotateCcw size={12} /> Restore
                      </button>
                    </div>
                    {version.note && (
                      <div className="mb-2 text-xs text-gray-500 italic">Note: {version.note}</div>
                    )}
                    <div className="bg-gray-100 dark:bg-gray-900 p-3 rounded text-xs font-mono text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {version.content}
                    </div>
                 </div>
               ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
          <div className="flex gap-3">
            {prompt && activeTab === 'edit' && (
              <>
                <button 
                  type="button" 
                  onClick={() => exportPrompt(prompt)}
                  className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium flex items-center gap-2 transition-colors"
                  title="Export this prompt as JSON"
                >
                  <Download size={16} /> Export
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                     if(confirm('Delete this prompt permanently?')) {
                       onDelete(prompt.id);
                       onClose();
                     }
                  }}
                  className="text-red-500 hover:text-red-700 text-sm font-medium flex items-center gap-2"
                >
                  Delete Prompt
                </button>
              </>
            )}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            {activeTab === 'edit' && (
              <button
                type="submit"
                form="prompt-form"
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all transform active:scale-95 flex items-center gap-2"
              >
                {prompt ? <><Layers size={18} /> Save New Version</> : 'Create Prompt'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromptEditor;