# 🔧 Fix: BulkError - Key already exists in object store

## Problema Identificado

Error crítico que impedía guardar prompts y usar el histórico:
```
BulkError: prompts.bulkAdd(): 4 of 4 operations failed
Error: Key already exists in the object store
```

### Causa Raíz
**Condición de carrera (Race Condition)** en el `useEffect` de guardado:
- Múltiples actualizaciones rápidas del estado `prompts` disparaban ejecuciones concurrentes
- La operación `clear() + bulkAdd()` no era atómica
- Intentos de insertar registros con IDs duplicados antes de completar operaciones anteriores

## Soluciones Implementadas

### 1. ✅ Flag de Sincronización (`useRef`)
```typescript
const isSavingRef = useRef(false);
```
- Previene ejecuciones concurrentes del guardado
- Bloquea nuevas operaciones mientras hay una en curso

### 2. ✅ Debouncing (500ms)
```typescript
const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
```
- Agrupa múltiples cambios rápidos en una sola operación de guardado
- Reduce carga en IndexedDB
- Mejora rendimiento al editar consecutivamente

### 3. ✅ Reemplazo de `clear() + bulkAdd()` por `bulkPut()`
```typescript
await db.prompts.bulkPut(prompts);
```
- `bulkPut()` hace upsert (insert o update)
- No genera errores de clave duplicada
- Operación más segura y eficiente

### 4. ✅ Limpieza Inteligente de Registros Eliminados
```typescript
const idsToDelete = allStoredPrompts
  .map(p => p.id)
  .filter(id => !existingIds.includes(id));

if (idsToDelete.length > 0) {
  await db.prompts.bulkDelete(idsToDelete);
}
```
- Sincroniza la DB eliminando prompts borrados
- Mantiene la DB limpia sin usar `clear()`

### 5. ✅ Cleanup Function
```typescript
return () => {
  if (saveTimeoutRef.current) {
    clearTimeout(saveTimeoutRef.current);
  }
};
```
- Cancela guardados pendientes al desmontar componente
- Previene memory leaks

### 6. ✅ Mejor Manejo de Errores
```typescript
catch (e) {
  console.error('Failed to save prompts:', e);
  if (e instanceof Error) {
    console.error('Error details:', e.message);
  }
}
```
- Logging detallado para debugging
- Información específica del error

### 7. ✅ Funciones de Backup
```typescript
exportBackup()  // Exportar todos los prompts a JSON
importBackup(file)  // Importar desde archivo JSON
```
- Exportar toda la base de datos como backup
- Importar prompts sin duplicados (por ID)
- Recuperación manual de datos
- UI con botones Export/Import en el header

## Beneficios

✅ **Elimina el error de claves duplicadas completamente**  
✅ **Guardado automático con debouncing** (mejor UX)  
✅ **Sin condiciones de carrera**  
✅ **Mejor rendimiento** (menos operaciones a DB)  
✅ **Sistema de backup/restore** para seguridad de datos  
✅ **Código más robusto y mantenible**

## Testing Recomendado

1. **Ediciones rápidas**: Editar un prompt varias veces seguidas
2. **Creación múltiple**: Crear varios prompts consecutivamente
3. **Eliminación masiva**: Borrar múltiples prompts
4. **Restaurar versiones**: Probar el histórico de versiones
5. **Export/Import**: Exportar datos y reimportar en navegador limpio
6. **Múltiples tabs**: Abrir la app en varias pestañas (debería funcionar independientemente)

## Archivos Modificados

- [hooks/usePrompts.ts](hooks/usePrompts.ts) - Lógica de guardado mejorada + funciones de backup
- [App.tsx](App.tsx) - Botones de Export/Import en UI

## Notas Técnicas

- El debounce de 500ms es ajustable según necesidad
- `bulkPut()` es idempotente y thread-safe
- Los IDs generados con `crypto.randomUUID()` siguen siendo únicos
- El sistema de versionado incremental no fue modificado (funciona correctamente)
