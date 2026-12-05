import { existsSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';
import app from './src/data/app.json';
import formExamples from './src/data/form-examples.json';
import navigation from './src/data/navigation.json';
import recordsSample from './src/data/records-sample.json';
import { columns, defaultState, listRecords, pageSizes, sampleList, statuses } from './src/assets/js/features/records/list.js';
import { listSummary, paginationItems } from './src/assets/js/ui/data-list.js';
import { stepLabel } from './src/assets/js/ui/steps.js';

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

function formInput(requestedType) {
    const textTypes = ['text', 'email', 'tel', 'url', 'password'];
    const rangeTypes = ['number', 'date', 'time'];
    const type = [...textTypes, ...rangeTypes].includes(requestedType) ? requestedType : 'text';
    return { type, text: textTypes.includes(type), range: rangeTypes.includes(type), textEntry: !['date', 'time'].includes(type) };
}

function formDescription(id, help, error, describedBy) {
    const references = typeof describedBy === 'string' ? describedBy.trim().split(/\s+/).filter(Boolean) : [];
    if (help) references.push(`${id}-help`);
    if (error) references.push(`${id}-error`);
    return [...new Set(references)].join(' ');
}

function formValue(value) {
    return value !== undefined && value !== null;
}

if (app.logo !== null && (
    typeof app.logo !== 'string' ||
    !/^\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|png|jpe?g|webp|avif)$/i.test(app.logo) ||
    !existsSync(resolve(root, 'public', app.logo.slice(1)))
)) {
    throw new Error('src/data/app.json: logo must be null or an image path under src/public/.');
}

function recordsView(id, caption, sample, actionHref) {
    const listFields = {
        id, caption, sample, actionHref, columns, statuses, pageSizes,
        keywordId: `${id}-keyword`, statusId: `${id}-status`, sizeId: `${id}-size`, pageSize: defaultState.pageSize,
        rowTemplate: columns.map((column) => ({ ...column, dateValue: column.date ? '2000-01-01' : undefined })),
        previousDisabled: true,
    };
    if (sample === 'live') return { ...listFields, pending: true, nextDisabled: true, actionLabel: '編集する' };
    const { records, state } = sampleList(recordsSample, sample);
    const result = listRecords(records, state);
    return {
        ...listFields,
        actionLabel: '詳細／編集の入口',
        keyword: state.keyword,
        rows: result.rows,
        summary: listSummary(result),
        items: paginationItems(result.page, result.pages),
        nextDisabled: result.pages <= 1,
        emptyMessage: result.total ? '検索条件に一致するデータがありません。' : 'データがありません。',
        emptyVariant: result.total ? 'no-results' : 'empty',
    };
}

async function pageContext(pagePath) {
    const page = pagePath.endsWith('/') ? `${pagePath}index.html` : pagePath;
    const current = page.replace(/^\//, '');
    const directory = posix.dirname(current);

    const catalog = current === 'ui-catalog/index.html'
        ? (await import('./src/ui-catalog/catalog-data.js')).catalogContext(new URL('./src/', import.meta.url))
        : {};

    return {
        ...catalog,
        app,
        listView: current === 'records/index.html'
            ? recordsView('records-list', 'データ一覧', 'live', './edit/') : undefined,
        ...(current === 'ui-catalog/index.html' && {
            basicList: {
                id: 'catalog-basic-list',
                caption: '基本テーブルと横スクロール',
                columns: columns.slice(0, 5).map((column) => ({ ...column, sortType: undefined })),
                rows: listRecords(recordsSample, defaultState).rows.slice(0, 3)
                    .map(({ cells }) => ({ cells: cells.slice(0, 5) })),
            },
            catalogLists: [
                recordsView('catalog-list-full', '検索・ソート・複数ページ', 'full', '../records/edit/'),
                recordsView('catalog-list-single', '1件の一覧', 'single', '../records/edit/'),
                recordsView('catalog-list-empty', '元データ0件', 'empty', '../records/edit/'),
                recordsView('catalog-list-miss', '検索結果0件', 'miss', '../records/edit/'),
            ],
            feedbackTabs: [
                { key: 'summary', label: '概要', partial: 'feedback-tab-summary' },
                { key: 'details', label: '詳細', text: 'パネルの内容を確認できます。' },
                { key: 'disabled', label: '無効', disabled: true },
            ],
            feedbackSteps: [
                { number: 1, label: '入力', state: 'current', description: '入力値はページを開いている間だけ保持されます。' },
                { number: 2, label: '確認', state: 'pending' },
                { number: 3, label: '完了', state: 'pending' },
                { number: 4, label: '操作不可の工程の見本', state: 'unavailable' },
            ],
        }),
        formExample: current === 'records/edit/index.html' ? formExamples.edit
            : current === 'ui-catalog/index.html' ? formExamples.catalog : undefined,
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
                prepareTabs: (tabs, initial) => {
                    if (!Array.isArray(tabs)) return [];
                    const selected = tabs.find((tab) => !tab.disabled && tab.key === initial)
                        ?? tabs.find((tab) => !tab.disabled);
                    return tabs.map((tab) => ({ ...tab, selected: tab === selected }));
                },
                stepLabel,
                stepCurrent: (state) => state === 'current',
                safeButtonHref,
                buttonClasses,
                buttonDisabled: (disabled, loading) => Boolean(disabled || loading),
                buttonType: (type) => ['submit', 'reset'].includes(type) ? type : 'button',
                formInput,
                formDescription,
                formValue,
                formTrue: (value) => value === true,
                formSelected: (value, initial, selected) => formValue(initial)
                    ? formValue(value) && String(value) === String(initial)
                    : selected === true,
                formOptionId: (id, index) => `${id}-option-${index + 1}`,
                formMessageId: (groupId, id) => groupId || id,
                formChoiceType: (type) => type === 'radio' ? 'radio' : 'checkbox',
                formSwitch: (type) => type === 'switch',
                formRadioRequired: (type, required) => type === 'radio' && required === true,
                formChoiceRequired: (type, groupRequired, optionRequired) => optionRequired === true
                    || (type === 'radio' && groupRequired === true),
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
