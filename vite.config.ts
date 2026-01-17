import path from 'path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';

// Plugin para generar y aplicar nonces CSP dinámicos
function cspNoncePlugin(): Plugin {
  let nonce: string;
  
  return {
    name: 'csp-nonce',
    configureServer(server) {
      // Generar nuevo nonce en cada recarga
      server.middlewares.use((req, res, next) => {
        nonce = crypto.randomBytes(16).toString('base64');
        next();
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        // Generar nonce para build
        if (!nonce) {
          nonce = crypto.randomBytes(16).toString('base64');
        }
        
        // Reemplazar placeholder con nonce real en CSP
        html = html.replace(/%VITE_NONCE%/g, nonce);
        
        // Script para interceptar createElement y añadir nonce a todos los elementos style
        const nonceInjector = `<script nonce="${nonce}">
(function() {
  window.__vite_nonce__ = "${nonce}";
  const originalCreateElement = document.createElement;
  document.createElement = function(tagName, options) {
    const element = originalCreateElement.call(document, tagName, options);
    if (tagName === 'style' || tagName === 'STYLE') {
      element.setAttribute('nonce', window.__vite_nonce__);
    }
    return element;
  };
})();
</script>`;
        
        // Inyectar el script interceptor lo antes posible en el head
        html = html.replace(/<head>/i, `<head>\n${nonceInjector}`);
        
        // Inyectar nonce en scripts y estilos inline existentes
        html = html.replace(/<script((?![^>]*nonce=)[^>]*(?![^>]*src=))>/gi, `<script nonce="${nonce}"$1>`);
        html = html.replace(/<style((?![^>]*nonce=)[^>]*)>/gi, `<style nonce="${nonce}"$1>`);
        
        return html;
      },
    },
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        cspNoncePlugin(),
        react()
      ],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        // ✅ Deshabilitar sourcemaps en producción
        sourcemap: false,
      }
    };
});
