import { existsSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import app from './src/data/app.json';
import navigation from './src/data/navigation.json';

const root = fileURLToPath(new URL('./src/', import.meta.url));

function safeButtonHref(href, disabled, loading) {
    if (disabled || loading || typeof href !== 'string' || !href || /[\s\\\p{Cc}]/u.test(href) || href.startsWith('//')) return '';
    if (!/^[a-z][a-z\d+.-]*:/i.test(href)) return href;
    if (!/^https?:\/\//i.test(href)) return '';
    return URL.canParse(href) ? href : '';
}

function buttonClasses(variant, size, fullWidth, label) {
    const classes = ['c-button'];
    if (['primary', 'secondary', 'outline', 'ghost', 'danger'].includes(variant)) classes.push(`c-button--${variant}`);
    if (['small', 'large'].includes(size)) classes.push(`c-button--${size}`);
    if (fullWidth) classes.push('c-button--full');
    if (!label) classes.push('c-button--icon-only');
    return classes.join(' ');
}

if (app.logo !== null && (
    typeof app.logo !== 'string' ||
    !/^\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|jpe?g|webp|avif)$/i.test(app.logo) ||
    !existsSync(resolve(root, 'public', app.logo.slice(1)))
)) {
    throw new Error('src/data/app.json: logo must be null or an image path under src/public/.');
}

function pageContext(pagePath) {
    const page = pagePath.endsWith('/') ? `${pagePath}index.html` : pagePath;
    const current = page.replace(/^\//, '');
    const directory = posix.dirname(current);

    return {
        app,
        navigation: navigation.map((item) => {
            const relative = posix.relative(directory, posix.dirname(item.path));
            return {
                ...item,
                href: relative ? `${relative}/` : './',
                current: item.path === current,
            };
        }),
    };
}

export default defineConfig({
    root,
    appType: 'mpa',
    base: './',
    css: {
        preprocessorOptions: { scss: { api: 'modern' } },
    },
    plugins: [
        handlebars({
            partialDirectory: resolve(root, 'partials'),
            context: pageContext,
            helpers: {
                safeButtonHref,
                buttonClasses,
                buttonDisabled: (disabled, loading) => Boolean(disabled || loading),
                buttonType: (type) => ['submit', 'reset'].includes(type) ? type : 'button',
            },
        }),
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
