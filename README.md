# PromptVault

## 📋 Descripción

PromptVault es una aplicación web moderna y eficiente para almacenar, organizar y gestionar prompts de inteligencia artificial. Diseñada para desarrolladores, investigadores y entusiastas de la IA, ofrece una interfaz intuitiva para mantener un repositorio personal de prompts, con soporte para versiones, etiquetas, búsqueda avanzada y exportación de datos.

La aplicación permite gestionar prompts para múltiples modelos de IA como GPT-4, Claude, Gemini y otros, facilitando la experimentación y el seguimiento de evoluciones en tus interacciones con IA.

## ✨ Características Principales

### 🎯 Gestión de Prompts
- **CRUD Completo**: Crea, edita, elimina y visualiza prompts de manera estructurada
- **Versionado Inteligente**: Mantén un historial completo de versiones con notas opcionales
- **Restauración de Versiones**: Vuelve a cualquier versión anterior con un solo clic

### 🏷️ Organización y Búsqueda
- **Etiquetas Personalizadas**: Organiza tus prompts con múltiples tags
- **Filtros Avanzados**: Por título, contenido, etiquetas o modelo de IA
- **Búsqueda en Tiempo Real**: Encuentra instantáneamente lo que necesitas

### 🤖 Soporte Multi-Modelo
- GPT-4 / GPT-3.5 (OpenAI)
- Claude 3.5 (Anthropic)
- Gemini (Google)
- Midjourney
- Modelos personalizados

### 💾 Importación y Exportación
- **Exportar Prompt Individual**: Comparte prompts específicos como JSON
- **Exportar Base Completa**: Backup completo de todos tus prompts
- **Importación Inteligente**: Detecta automáticamente el formato (individual/backup)
- **Preview de Importación**: Vista previa antes de confirmar
- **Manejo de Duplicados**: Elige reemplazar u omitir prompts existentes
- **Validación con Zod**: Seguridad y verificación de estructura de datos

### 🎨 Interfaz y UX
- **Temas**: Modo claro, oscuro y automático según el sistema
- **Responsive**: Funciona perfectamente en desktop, tablet y móvil
- **Modales Interactivos**: Experiencia visual profesional
- **Dark Mode**: Soporte completo con tema oscuro elegante

### 🔒 Almacenamiento y Seguridad
- **IndexedDB**: Persistencia local sin necesidad de backend
- **Sin Errores de Guardado**: Sistema robusto con debouncing y control de concurrencia
- **Backup Automático**: Sistema de guardado inteligente cada 500ms
- **Recuperación de Datos**: Exporta e importa para backup/migración

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React 19 con TypeScript
- **Build Tool**: Vite
- **Base de Datos**: Dexie (IndexedDB wrapper)
- **UI Components**: React con CSS personalizado
- **Gestión de Paquetes**: pnpm
- **Desarrollo**: Hot reload con Vite

## 📦 Instalación

### Prerrequisitos

- Node.js (versión 18 o superior)
- pnpm (recomendado) o npm

### Pasos de Instalación

1. **Clona el repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/promptvault.git
   cd promptvault
   ```

2. **Instala las dependencias**:
   ```bash
   pnpm install
   # o si prefieres npm
   npm install
   ```

3. **Ejecuta la aplicación en modo desarrollo**:
   ```bash
   pnpm dev
   # o
   npm run dev
   ```

4. **Accede a la aplicación**:
   Abre tu navegador en `http://localhost:5173`

## 🚀 Uso

### Interfaz Principal

Al abrir la aplicación, verás:
- Una barra de búsqueda para filtrar prompts
- Filtros por etiquetas y modelos
- Una lista de tarjetas de prompts
- Botones para crear nuevos prompts y cambiar tema

### Crear un Nuevo Prompt

1. Haz clic en el botón "+" o "Nuevo Prompt"
2. Completa el formulario:
   - **Título**: Nombre descriptivo del prompt
   - **Contenido**: El texto del prompt
   - **Modelo**: Selecciona el modelo de IA objetivo
   - **Etiquetas**: Agrega etiquetas separadas por comas

### Editar y Versionar

- Haz clic en cualquier prompt para editarlo
- Cada edición crea una nueva versión automáticamente
- Puedes agregar notas a las versiones para seguimiento

### Búsqueda y Filtrado

- Usa la barra de búsqueda para texto libre
- Filtra por etiquetas específicas
- Filtra por modelo de IA

### Exportación

- Utiliza el botón de descarga para exportar todos tus prompts
- Los datos se exportan en formato JSON estructurado

## 📚 Dependencias

### Dependencias de Producción
- **React**: ^19.2.3 - Biblioteca principal para la interfaz
- **React DOM**: ^19.2.3 - Renderizado en el navegador
- **Dexie**: ^4.2.1 - Wrapper para IndexedDB

### Dependencias de Desarrollo
- **TypeScript**: ~5.8.2 - Tipado estático
- **Vite**: ^6.2.0 - Herramienta de build rápida
- **@vitejs/plugin-react**: ^5.0.0 - Plugin de React para Vite
- **@types/node**: ^22.14.0 - Tipos para Node.js

## 🏗️ Arquitectura

La aplicación sigue una arquitectura de componentes React con hooks personalizados:

- **Componentes**: `PromptCard`, `PromptEditor`, `Icons`
- **Hooks**: `usePrompts` para gestión de estado y operaciones CRUD
- **Utilidades**: `exportUtils` para funcionalidades de exportación
- **Tipos**: Definiciones TypeScript en `types.ts`

Los datos se almacenan localmente usando IndexedDB a través de Dexie, asegurando persistencia sin necesidad de backend.

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Para contribuir:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Guías de Desarrollo

- Usa TypeScript para todo el código nuevo
- Sigue las convenciones de nomenclatura existentes
- Agrega tests para nuevas funcionalidades
- Actualiza la documentación según sea necesario

## 📄 Licencia

Este proyecto está bajo la Licencia Apache 2.0. Ver el archivo `LICENSE.md` para más detalles.

## 📞 Soporte

Si encuentras problemas o tienes sugerencias:

- Abre un issue en GitHub
- Revisa la documentación en este README
- Contribuye con mejoras al código

---

**Desarrollado con ❤️ para la comunidad de IA**
