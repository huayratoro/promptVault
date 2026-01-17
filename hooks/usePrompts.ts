import { useState, useEffect, useCallback } from 'react';
import Dexie from 'dexie';
import { Prompt, PromptFormData, Version } from '../types';
import { validatePromptFormData } from '../utils/validation';

// Definir la base de datos Dexie
class PromptVaultDB extends Dexie {
  prompts: Dexie.Table<Prompt, string>;

  constructor() {
    super('PromptVaultDB');
    this.version(1).stores({
      prompts: 'id, title, model, tags, createdAt, updatedAt'
    });
    this.prompts = this.table('prompts');
  }
}

const db = new PromptVaultDB();

export const usePrompts = () => {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(true);

  // Load from IndexedDB on mount
  useEffect(() => {
    const loadPrompts = async () => {
      try {
        await db.open();
        const storedPrompts = await db.prompts.toArray();
        setPrompts(storedPrompts);
      } catch (e) {
        console.error('Failed to load prompts', e);
      } finally {
        setLoading(false);
      }
    };
    loadPrompts();
  }, []);

  // Save to IndexedDB whenever prompts change
  useEffect(() => {
    const savePrompts = async () => {
      if (!loading) {
        try {
          await db.prompts.clear();
          await db.prompts.bulkAdd(prompts);
        } catch (e) {
          console.error('Failed to save prompts', e);
        }
      }
    };
    savePrompts();
  }, [prompts, loading]);

  const addPrompt = useCallback(async (data: PromptFormData) => {
    // ✅ Validar datos antes de guardar
    const validation = validatePromptFormData(data);
    if (!validation.success) {
      console.error('Validation error:', validation.error.issues);
      throw new Error('Datos del prompt inválidos: ' + validation.error.issues.map(e => e.message).join(', '));
    }
    
    const validData = validation.data;
    const newPrompt: Prompt = {
      id: crypto.randomUUID(),
      title: validData.title,
      currentVersionContent: validData.content,
      model: validData.model,
      tags: validData.tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      history: [
        {
          versionNumber: 1,
          content: validData.content,
          timestamp: new Date().toISOString(),
          note: 'Initial version',
        },
      ],
    };
    setPrompts((prev) => [newPrompt, ...prev]);
  }, []);

  const updatePrompt = useCallback(async (id: string, data: PromptFormData) => {
    // ✅ Validar datos antes de guardar
    const validation = validatePromptFormData(data);
    if (!validation.success) {
      console.error('Validation error:', validation.error.issues);
      throw new Error('Datos del prompt inválidos: ' + validation.error.issues.map(e => e.message).join(', '));
    }
    
    const validData = validation.data;
    setPrompts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;

        const currentVersionNumber = p.history.length > 0 ? p.history[0].versionNumber : 0;
        const newVersionNumber = currentVersionNumber + 1;

        const newVersion: Version = {
          versionNumber: newVersionNumber,
          content: validData.content,
          timestamp: new Date().toISOString(),
          note: validData.note || `Update to v${newVersionNumber}`,
        };

        const isContentChanged = p.currentVersionContent !== validData.content;

        const newHistory = isContentChanged
          ? [newVersion, ...p.history]
          : p.history;

        return {
          ...p,
          title: validData.title,
          currentVersionContent: validData.content,
          model: validData.model,
          tags: validData.tags,
          updatedAt: new Date().toISOString(),
          history: newHistory,
        };
      })
    );
  }, []);

  const deletePrompt = useCallback(async (id: string) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const restoreVersion = useCallback(async (promptId: string, version: Version) => {
    setPrompts((prev) =>
      prev.map((p) => {
        if (p.id !== promptId) return p;

        const newVersionNumber = p.history.length > 0 ? p.history[0].versionNumber + 1 : 1;

        const restoredVersion: Version = {
            versionNumber: newVersionNumber,
            content: version.content,
            timestamp: new Date().toISOString(),
            note: `Restored from v${version.versionNumber}`
        };

        return {
          ...p,
          currentVersionContent: version.content,
          updatedAt: new Date().toISOString(),
          history: [restoredVersion, ...p.history]
        };
      })
    );
  }, []);

  return {
    prompts,
    loading,
    addPrompt,
    updatePrompt,
    deletePrompt,
    restoreVersion
  };
};