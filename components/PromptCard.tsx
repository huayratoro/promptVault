import React, { useState } from 'react';
import { Prompt } from '../types';
import { Copy, Bot, Check, Layers, Download } from './Icons';
import { exportPrompt } from '../utils/exportUtils';

interface PromptCardProps {
  prompt: Prompt;
  onClick: (prompt: Prompt) => void;
  onDelete: (id: string) => void;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, onClick, onDelete }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(prompt.currentVersionContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = (e: React.MouseEvent) => {
    e.stopPropagation();
    exportPrompt(prompt);
  };

  const getModelColor = (model: string) => {
    if (model.includes('GPT')) return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
    if (model.includes('Claude')) return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400';
    if (model.includes('Gemini')) return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
    if (model.includes('Midjourney')) return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400';
    return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-400';
  };

  return (
    <div 
      onClick={() => onClick(prompt)}
      className="group relative flex flex-col justify-between bg-white dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-500 shadow-sm hover:shadow-md transition-all cursor-pointer h-full"
    >
      <div>
        <div className="flex justify-between items-start mb-3">
          <div className={`text-xs font-semibold px-2 py-1 rounded-md flex items-center gap-1.5 ${getModelColor(prompt.model)}`}>
            <Bot size={14} />
            {prompt.model}
          </div>
          <div className="flex gap-1">
            <button
              onClick={handleExport}
              className="text-gray-400 hover:text-primary-600 dark:text-gray-500 dark:hover:text-primary-400 transition-colors p-1.5 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700"
              title="Export as JSON"
            >
              <Download size={16} />
            </button>
            <button
              onClick={handleCopy}
              className="text-gray-400 hover:text-primary-600 dark:text-gray-500 dark:hover:text-primary-400 transition-colors p-1.5 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700"
              title="Copy to clipboard"
            >
              {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-2 line-clamp-1">{prompt.title}</h3>
        
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed font-mono bg-gray-50 dark:bg-gray-900/50 p-2 rounded border border-gray-100 dark:border-gray-800/50">
          {prompt.currentVersionContent}
        </p>
      </div>

      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          {prompt.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
          {prompt.tags.length > 3 && (
            <span className="text-xs text-gray-400 dark:text-gray-500 px-1 py-0.5">
              +{prompt.tags.length - 3}
            </span>
          )}
        </div>

        <div className="flex justify-between items-center text-xs text-gray-400 dark:text-gray-500 pt-3 border-t border-gray-100 dark:border-gray-700">
            <span className="flex items-center gap-1">
                <Layers size={12} />
                v{prompt.history.length > 0 ? prompt.history[0].versionNumber : 1}.0
            </span>
            <span>{new Date(prompt.updatedAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default PromptCard;