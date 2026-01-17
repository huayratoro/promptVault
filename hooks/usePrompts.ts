import { useState, useEffect, useCallback, useRef } from 'react';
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

  // Save to IndexedDB whenever prompts change (with debouncing and race condition protection)
  const isSavingRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear any pending save
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Don't save during initial load
    if (loading) {
      return;
    }

    // Debounce save operation (500ms)
    saveTimeoutRef.current = setTimeout(async () => {
      // Prevent concurrent saves
      if (isSavingRef.current) {
        return;
      }

      isSavingRef.current = true;
      try {
        // Use bulkPut instead of clear + bulkAdd to avoid race conditions
        // bulkPut does upsert (insert or update), avoiding duplicate key errors
        await db.prompts.bulkPut(prompts);
        
        // Clean up prompts that were deleted
        const existingIds = prompts.map(p => p.id);
        const allStoredPrompts = await db.prompts.toArray();
        const idsToDelete = allStoredPrompts
          .map(p => p.id)
          .filter(id => !existingIds.includes(id));
        
        if (idsToDelete.length > 0) {
          await db.prompts.bulkDelete(idsToDelete);
        }
      } catch (e) {
        console.error('Failed to save prompts:', e);
        // Notify user of save failure
        if (e instanceof Error) {
          console.error('Error details:', e.message);
        }
      } finally {
        isSavingRef.current = false;
      }
    }, 500);

    // Cleanup function: cancel pending saves
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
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

  // Export all prompts as JSON backup
  const exportBackup = useCallback(() => {
    const exportData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      count: prompts.length,
      prompts: prompts,
    };

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const timestamp = new Date().toISOString().split('T')[0];
    a.download = `promptvault-backup-${timestamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [prompts]);

  // Import prompts from JSON backup
  const importBackup = useCallback((file: File) => {
    return new Promise<{ success: boolean; message: string; count?: number }>((resolve) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const json = e.target?.result as string;
          const data = JSON.parse(json);
          
          if (!data.prompts || !Array.isArray(data.prompts)) {
            resolve({ success: false, message: 'Formato de archivo inválido' });
            return;
          }

          // Validate basic structure of each prompt
          const validPrompts = data.prompts.filter((p: any) => 
            p.id && p.title && p.currentVersionContent && p.history
          );

          if (validPrompts.length === 0) {
            resolve({ success: false, message: 'No se encontraron prompts válidos en el archivo' });
            return;
          }

          // Merge with existing prompts (avoid duplicates by ID)
          setPrompts((prev) => {
            const existingIds = new Set(prev.map(p => p.id));
            const newPrompts = validPrompts.filter((p: Prompt) => !existingIds.has(p.id));
            return [...prev, ...newPrompts];
          });

          resolve({ 
            success: true, 
            message: `${validPrompts.length} prompts importados correctamente`,
            count: validPrompts.length
          });
        } catch (error) {
          resolve({ 
            success: false, 
            message: error instanceof Error ? error.message : 'Error al leer el archivo' 
          });
        }
      };

      reader.onerror = () => {
        resolve({ success: false, message: 'Error al leer el archivo' });
      };

      reader.readAsText(file);
    });
  }, []);

  return {
    prompts,
    loading,
    addPrompt,
    updatePrompt,
    deletePrompt,
    restoreVersion,
    exportBackup,
    importBackup
  };
};