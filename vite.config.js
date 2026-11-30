import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';

const root = fileURLToPath(new URL('./src/', import.meta.url));

export default defineConfig({
    root,
    base: './',
    css: {
        preprocessorOptions: { scss: { api: 'modern' } },
    },
    plugins: [
        handlebars({ partialDirectory: resolve(root, 'partials') }),
    ],
    build: {
        outDir: '../dist',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                dashboard: resolve(root, 'index.html'),
                records: resolve(root, 'records/index.html'),
                recordEdit: resolve(root, 'records/edit/index.html'),
            },
        },
    },
    resolve: {
        alias: { '@': root },
    },
    server: {
        open: true,
        port: 5173,
        watch: { usePolling: true },
    },
});
