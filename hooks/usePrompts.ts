import { useState, useEffect, useCallback, useRef } from 'react';
import Dexie from 'dexie';
import { Prompt, PromptFormData, Version } from '../types';
import { validatePromptFormData, validatePrompt, validateBackup } from '../utils/validation';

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

  // Import prompts from JSON backup (with preview and duplicate handling)
  const importBackup = useCallback((file: File, options?: { skipPreview?: boolean; handleDuplicates?: 'skip' | 'replace' }) => {
    return new Promise<{ success: boolean; message: string; count?: number; preview?: { type: 'single' | 'backup'; data: any; duplicates: string[] } }>((resolve) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const json = e.target?.result as string;
          const data = JSON.parse(json);
          
          // Detect format type
          let importType: 'single' | 'backup' | 'invalid';
          let promptsToImport: Prompt[] = [];
          
          // Try validating as backup first
          const backupValidation = validateBackup(data);
          if (backupValidation.success) {
            importType = 'backup';
            promptsToImport = backupValidation.data.prompts;
          } else {
            // Try validating as single prompt
            const promptValidation = validatePrompt(data);
            if (promptValidation.success) {
              importType = 'single';
              promptsToImport = [promptValidation.data];
            } else {
              importType = 'invalid';
              resolve({ 
                success: false, 
                message: 'Formato de archivo inválido. El archivo no es un prompt válido ni un backup completo.'
              });
              return;
            }
          }

          if (promptsToImport.length === 0) {
            resolve({ success: false, message: 'No se encontraron prompts válidos en el archivo' });
            return;
          }

          // Check for duplicates
          const existingIds = new Set(prompts.map(p => p.id));
          const duplicateIds = promptsToImport.filter(p => existingIds.has(p.id)).map(p => p.id);
          
          // If preview requested (default), return preview data
          if (!options?.skipPreview) {
            resolve({
              success: true,
              message: 'preview',
              preview: {
                type: importType,
                data: promptsToImport,
                duplicates: duplicateIds
              }
            });
            return;
          }

          // Handle duplicates based on option
          let finalPrompts: Prompt[];
          if (duplicateIds.length > 0) {
            if (options?.handleDuplicates === 'skip') {
              finalPrompts = promptsToImport.filter(p => !existingIds.has(p.id));
            } else if (options?.handleDuplicates === 'replace') {
              // Remove existing and add new
              setPrompts((prev) => prev.filter(p => !duplicateIds.includes(p.id)));
              finalPrompts = promptsToImport;
            } else {
              // Should not reach here (preview handles this)
              finalPrompts = promptsToImport.filter(p => !existingIds.has(p.id));
            }
          } else {
            finalPrompts = promptsToImport;
          }

          // Import prompts
          setPrompts((prev) => [...finalPrompts, ...prev]);

          const message = importType === 'single' 
            ? `1 prompt importado correctamente: "${finalPrompts[0]?.title}"` 
            : `${finalPrompts.length} prompts importados correctamente`;
          
          resolve({ 
            success: true, 
            message,
            count: finalPrompts.length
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
  }, [prompts]);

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