import { Prompt } from '../types';

/**
 * Exporta un prompt individual a JSON con la versión actual
 */
export const exportPrompt = (prompt: Prompt): void => {
  const exportData = {
    id: prompt.id,
    title: prompt.title,
    currentVersionContent: prompt.currentVersionContent,
    model: prompt.model,
    tags: prompt.tags,
    createdAt: prompt.createdAt,
    updatedAt: prompt.updatedAt,
    history: prompt.history,
    exportedAt: new Date().toISOString(),
  };

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  downloadFile(blob, `prompt-${sanitizeFilename(prompt.title)}-${formatDate()}.json`);
};

/**
 * Exporta toda la base de datos de prompts a JSON
 */
export const exportAllPrompts = (prompts: Prompt[]): void => {
  const exportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    count: prompts.length,
    prompts: prompts.map(prompt => ({
      id: prompt.id,
      title: prompt.title,
      currentVersionContent: prompt.currentVersionContent,
      model: prompt.model,
      tags: prompt.tags,
      createdAt: prompt.createdAt,
      updatedAt: prompt.updatedAt,
      history: prompt.history,
    })),
  };

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  downloadFile(blob, `promptvault-backup-${formatDate()}.json`);
};

/**
 * Descarga un archivo blob
 */
const downloadFile = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Sanitiza el nombre de archivo
 */
const sanitizeFilename = (filename: string): string => {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
};

/**
 * Formatea la fecha actual para usar en nombres de archivo
 */
const formatDate = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0] + '-' + now.getTime().toString().slice(-5);
};
