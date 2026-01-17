import React from 'react';
import { X, Package, FileText, AlertTriangle, Check } from './Icons';

interface ImportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (handleDuplicates?: 'skip' | 'replace') => void;
  type: 'single' | 'backup';
  data: any[];
  duplicates: string[];
}

const ImportPreviewModal: React.FC<ImportPreviewModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  type,
  data,
  duplicates
}) => {
  if (!isOpen) return null;

  const count = data.length;
  const typeLabel = type === 'single' ? 'Prompt Individual' : 'Backup Completo';
  const hasDuplicates = duplicates.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            {type === 'single' ? (
              <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg">
                <FileText size={24} className="text-primary-600 dark:text-primary-400" />
              </div>
            ) : (
              <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg">
                <Package size={24} className="text-primary-600 dark:text-primary-400" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Vista Previa de Importación
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{typeLabel}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {/* Summary */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{count}</span>
              <span className="text-gray-600 dark:text-gray-400">
                prompt{count > 1 ? 's' : ''} {count > 1 ? 'encontrados' : 'encontrado'}
              </span>
            </div>
          </div>

          {/* Prompt Details */}
          {type === 'single' ? (
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg mb-4">
              <div className="space-y-2">
                <div>
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Título</span>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{data[0].title}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Modelo</span>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{data[0].model}</p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Versiones</span>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{data[0].history.length}</p>
                  </div>
                </div>
                {data[0].tags.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Tags</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {data[0].tags.map((tag: string, idx: number) => (
                        <span 
                          key={idx}
                          className="text-xs px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg mb-4">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2 block">
                Prompts a Importar
              </span>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {data.slice(0, 10).map((prompt: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <Check size={14} className="text-green-500 flex-shrink-0" />
                    <span className="text-gray-900 dark:text-white truncate">{prompt.title}</span>
                    <span className="text-xs text-gray-500">({prompt.model})</span>
                  </div>
                ))}
                {count > 10 && (
                  <p className="text-xs text-gray-500 italic pt-2">... y {count - 10} más</p>
                )}
              </div>
            </div>
          )}

          {/* Duplicates Warning */}
          {hasDuplicates && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-900 dark:text-amber-100 mb-1">
                    {duplicates.length} prompt{duplicates.length > 1 ? 's' : ''} ya existe{duplicates.length > 1 ? 'n' : ''} en tu biblioteca
                  </p>
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    Los prompts con IDs duplicados pueden ser reemplazados u omitidos según tu elección.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
          {hasDuplicates ? (
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => onConfirm('skip')}
                className="flex-1 px-4 py-2.5 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                Omitir Duplicados
              </button>
              <button
                onClick={() => onConfirm('replace')}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                Reemplazar Existentes
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => onConfirm('skip')}
                className="flex-1 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all"
              >
                Confirmar Importación
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportPreviewModal;
