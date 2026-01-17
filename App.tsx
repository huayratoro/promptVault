import React, { useState, useMemo } from 'react';
import { usePrompts } from './hooks/usePrompts';
import PromptCard from './components/PromptCard';
import PromptEditor from './components/PromptEditor';
import ImportPreviewModal from './components/ImportPreviewModal';
import { Prompt, PromptFormData } from './types';
import { Plus, Search, Tag, Layers, Moon, Sun, Bot, Monitor, Download } from './components/Icons';

function App() {
  const { prompts, addPrompt, updatePrompt, deletePrompt, restoreVersion, exportBackup, importBackup } = usePrompts();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | undefined>(undefined);
  const [theme, setTheme] = useState<'system' | 'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved === 'dark' || saved === 'light' || saved === 'system') ? saved : 'system';
  });
  const [importPreview, setImportPreview] = useState<{ isOpen: boolean; type?: 'single' | 'backup'; data?: any[]; duplicates?: string[]; file?: File }>({ isOpen: false });

  // Handle Theme
  React.useEffect(() => {
    localStorage.setItem('theme', theme);

    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    if (theme === 'dark') {
      applyTheme(true);
    } else if (theme === 'light') {
      applyTheme(false);
    } else { // system
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches);

      // Listen for real-time system preference changes
      const handler = (e: MediaQueryListEvent) => applyTheme(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, [theme]);

  // Derived State: All unique tags and models
  const allTags = useMemo(() => Array.from(new Set(prompts.flatMap(p => p.tags))), [prompts]);
  const allModels = useMemo(() => Array.from(new Set(prompts.map(p => p.model))), [prompts]);

  // Filter Logic
  const filteredPrompts = prompts.filter(p => {
    const matchesSearch = (p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.currentVersionContent.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTag = selectedTag ? p.tags.includes(selectedTag) : true;
    const matchesModel = selectedModel ? p.model === selectedModel : true;

    return matchesSearch && matchesTag && matchesModel;
  });

  const handleOpenCreate = () => {
    setEditingPrompt(undefined);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setIsEditorOpen(true);
  };

  const handleSave = (data: PromptFormData) => {
    if (editingPrompt) {
      updatePrompt(editingPrompt.id, data);
    } else {
      addPrompt(data);
    }
  };

  const handleImportBackup = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // First, get preview
        const previewResult = await importBackup(file);

        if (!previewResult.success || !previewResult.preview) {
          alert(`✗ Error: ${previewResult.message}`);
          return;
        }

        const { type, data, duplicates } = previewResult.preview;

        // Show preview modal
        setImportPreview({
          isOpen: true,
          type,
          data,
          duplicates,
          file
        });
      }
    };
    input.click();
  };

  const handleConfirmImport = async (handleDuplicates?: 'skip' | 'replace') => {
    if (!importPreview.file) return;

    const finalResult = await importBackup(importPreview.file, {
      skipPreview: true,
      handleDuplicates: handleDuplicates || 'skip'
    });

    setImportPreview({ isOpen: false });

    if (finalResult.success) {
      alert(`✓ ${finalResult.message}`);
    } else {
      alert(`✗ Error: ${finalResult.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* Sidebar - Desktop */}
      <aside className="w-full md:w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 flex flex-col h-auto md:h-screen sticky top-0 z-10">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
          <div className="bg-primary-600 p-2 rounded-lg text-white">
            <Layers size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">PromptVault</h1>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          {/* Models Filter */}
          <div className="mb-8">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Models</h3>
            <button
              onClick={() => setSelectedModel(null)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm mb-1 transition-colors ${!selectedModel ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
              All Models
            </button>
            {allModels.map(model => (
              <button
                key={model}
                onClick={() => setSelectedModel(model === selectedModel ? null : model)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm mb-1 transition-colors flex items-center gap-2 ${selectedModel === model ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400 font-medium' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
              >
                <Bot size={14} /> {model}
              </button>
            ))}
          </div>

          {/* Tags Filter */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">Tags</h3>
            <div className="flex flex-wrap gap-2 px-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={`text-xs px-2 py-1 rounded-full border transition-colors ${!selectedTag ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}
              >
                All
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`text-xs px-2 py-1 rounded-full border transition-colors flex items-center gap-1 ${selectedTag === tag ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}
                >
                  <Tag size={10} /> {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* User / Theme Toggle */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setTheme(theme === 'system' ? 'dark' : theme === 'dark' ? 'light' : 'system')}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            {theme === 'system' ? <Monitor size={18} /> : theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            <span className="text-sm font-medium">
              {theme === 'system' ? 'System' : theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 md:px-8 z-10 sticky top-0">
          <div className="flex-1 max-w-lg relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search prompts by title or content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border-none rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white transition-all placeholder-gray-500"
            />
          </div>
          <div className="ml-4 flex gap-2">
            <button
              onClick={exportBackup}
              className="hidden md:flex bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow-md transition-all items-center gap-2 active:scale-95"
              title="Export database backup"
            >
              <Download size={20} /> Export
            </button>
            <button
              onClick={handleImportBackup}
              className="hidden md:flex bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow-md transition-all items-center gap-2 active:scale-95"
              title="Import database backup"
            >
              <Download size={20} className="rotate-180" /> Import
            </button>
            <button
              onClick={handleOpenCreate}
              className="hidden md:flex bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow-md transition-all items-center gap-2 active:scale-95"
            >
              <Plus size={20} /> New Prompt
            </button>
            {/* Mobile Buttons */}
            <div className="md:hidden flex gap-1">
              <button
                onClick={exportBackup}
                className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 p-2 rounded-lg"
                title="Export backup"
              >
                <Download size={20} />
              </button>
              <button
                onClick={handleImportBackup}
                className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 p-2 rounded-lg"
                title="Import backup"
              >
                <Download size={20} className="rotate-180" />
              </button>
              <button
                onClick={handleOpenCreate}
                className="bg-primary-600 text-white p-2 rounded-lg shadow-lg"
              >
                <Plus size={24} />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Grid */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          {filteredPrompts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
              {filteredPrompts.map(prompt => (
                <div key={prompt.id} className="h-full">
                  <PromptCard
                    prompt={prompt}
                    onClick={handleOpenEdit}
                    onDelete={deletePrompt}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
              <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-full mb-4">
                <Layers size={48} className="text-gray-300 dark:text-gray-600" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">No prompts found</h3>
              <p className="max-w-xs mx-auto mb-6">Start by creating your first prompt or adjusting your search filters.</p>
              <button onClick={handleOpenCreate} className="text-primary-600 hover:text-primary-700 font-medium">Create a prompt</button>
            </div>
          )}
        </div>
      </main>

      {/* Editor Modal */}
      <PromptEditor
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        prompt={editingPrompt}
        onSave={handleSave}
        onDelete={deletePrompt}
        onRestore={restoreVersion}
      />

      {/* Import Preview Modal */}
      <ImportPreviewModal
        isOpen={importPreview.isOpen}
        onClose={() => setImportPreview({ isOpen: false })}
        onConfirm={handleConfirmImport}
        type={importPreview.type || 'backup'}
        data={importPreview.data || []}
        duplicates={importPreview.duplicates || []}
      />
    </div>
  );
}

export default App;