import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'script.js',
          chunkFileNames: 'script-[name].js',
          assetFileNames: (assetInfo: {names?: string[]; name?: string}) => {
            const firstName = assetInfo.names?.[0] || assetInfo.name || '';
            if (firstName.endsWith('.css')) {
              return 'style.css';
            }
            return 'assets/[name]-[hash][extname]';
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'ensure-content-js-order',
        transformIndexHtml: {
          order: 'post',
          handler(html: string) {
            const cleaned = html.replace(
              /\s*<script[^>]*src="\.\/content\.js"[^>]*><\/script>\s*/gi,
              '\n    ',
            );
            return cleaned.replace(
              /(<script[^>]*type="module"[^>]*>)/i,
              '<script src="./content.js"></script>\n    $1',
            );
          },
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Mirror clean ready-to-serve files (index.html, style.css, script.js,
          // content.js, .nojekyll, assets/audio) into docs/ for direct GitHub Pages hosting.
          const docsDir = path.resolve(__dirname, 'docs');
          if (fs.existsSync(distDir)) {
            fs.rmSync(docsDir, {recursive: true, force: true});
            fs.mkdirSync(docsDir, {recursive: true});
            for (const entry of ['index.html', 'style.css', 'script.js', 'content.js', '.nojekyll']) {
              const from = path.join(distDir, entry);
              if (fs.existsSync(from)) {
                fs.copyFileSync(from, path.join(docsDir, entry));
              }
            }
            const distAudio = path.join(distDir, 'assets', 'audio');
            if (fs.existsSync(distAudio)) {
              fs.cpSync(distAudio, path.join(docsDir, 'assets', 'audio'), {
                recursive: true,
                force: true,
              });
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
