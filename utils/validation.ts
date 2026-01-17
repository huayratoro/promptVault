import { z } from 'zod';

// Límites de seguridad
const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 50000;
const MAX_TAG_LENGTH = 50;
const MAX_TAGS_COUNT = 20;
const MAX_NOTE_LENGTH = 500;

// Regex para detectar patrones potencialmente peligrosos en tags
const SAFE_TAG_REGEX = /^[a-zA-Z0-9\-_\s\u00C0-\u024F]+$/;

// Esquema para Version
export const VersionSchema = z.object({
  versionNumber: z.number().int().positive(),
  content: z.string().max(MAX_CONTENT_LENGTH),
  timestamp: z.string().datetime(),
  note: z.string().max(MAX_NOTE_LENGTH).optional(),
});

// Esquema para PromptFormData (entrada del usuario)
export const PromptFormDataSchema = z.object({
  title: z.string()
    .min(1, 'El título es requerido')
    .max(MAX_TITLE_LENGTH, `El título no puede exceder ${MAX_TITLE_LENGTH} caracteres`)
    .trim(),
  content: z.string()
    .min(1, 'El contenido es requerido')
    .max(MAX_CONTENT_LENGTH, `El contenido no puede exceder ${MAX_CONTENT_LENGTH} caracteres`),
  model: z.string().min(1).max(100),
  tags: z.array(
    z.string()
      .max(MAX_TAG_LENGTH, `Cada tag no puede exceder ${MAX_TAG_LENGTH} caracteres`)
      .regex(SAFE_TAG_REGEX, 'Tag contiene caracteres no permitidos')
      .trim()
  ).max(MAX_TAGS_COUNT, `No puedes tener más de ${MAX_TAGS_COUNT} tags`),
  note: z.string().max(MAX_NOTE_LENGTH).optional(),
});

// Esquema para Prompt completo (para importación)
export const PromptSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(MAX_TITLE_LENGTH),
  currentVersionContent: z.string().max(MAX_CONTENT_LENGTH),
  model: z.string().min(1).max(100),
  tags: z.array(z.string().max(MAX_TAG_LENGTH)).max(MAX_TAGS_COUNT),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  history: z.array(VersionSchema),
});

// Esquema para archivo de backup completo
export const BackupSchema = z.object({
  version: z.string(),
  exportedAt: z.string().datetime(),
  count: z.number().int().nonnegative(),
  prompts: z.array(PromptSchema),
});

// Funciones de validación helper
export function validatePromptFormData(data: unknown) {
  return PromptFormDataSchema.safeParse(data);
}

export function validatePrompt(data: unknown) {
  return PromptSchema.safeParse(data);
}

export function validateBackup(data: unknown) {
  return BackupSchema.safeParse(data);
}

export type ValidatedPromptFormData = z.infer<typeof PromptFormDataSchema>;
export type ValidatedPrompt = z.infer<typeof PromptSchema>;
export type ValidatedBackup = z.infer<typeof BackupSchema>;
