import { initToasts } from '../assets/js/ui/toast.js';
import { qs, qsa } from '../assets/js/dom.js';

function normalized(value) {
    return value.normalize('NFKC').trim().toLocaleLowerCase('ja');
}

export function matchesQuery(search, query) {
    const keywords = normalized(query).split(/\s+/);
    const text = normalized(search);
    return keywords.every((keyword) => text.includes(keyword));
}

export function hashId(hash) {
    try {
        return decodeURIComponent(hash.slice(1));
    } catch {
        return '';
    }
}

const captureSelectors = {
    button: 'button.c-button--primary',
    card: '.c-card:first-child',
    'kpi-card': '.c-kpi-card:first-child, .c-card:first-child',
    badge: '.c-badge--success',
    table: '.c-table-scroll',
    dialog: '#demo-dialog-info',
    tabs: '[data-tabs]',
    accordion: 'details',
    notice: '.c-notice--success',
    toast: '[data-toasts]',
    steps: '[data-steps]',
    state: '.c-state',
};

function formatExample(example) {
    const copy = example.cloneNode(true);
    for (const element of [copy, ...copy.querySelectorAll('*')]) {
        for (const { name } of [...element.attributes]) {
            if (name.startsWith('data-demo-') || name === 'data-ui-demo-action') element.removeAttribute(name);
        }
        for (const name of [...element.classList]) {
            if (name.startsWith('l-ui-catalog__')) element.classList.remove(name);
        }
        if (element.getAttribute('class') === '') element.removeAttribute('class');
    }

    const lines = copy.outerHTML.split('\n');
    const indents = lines.slice(1).filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length);
    const offset = indents.length ? Math.min(...indents) : 0;
    return lines.map((line, index) => index ? line.slice(offset).trimEnd() : line.trimEnd()).join('\n');
}

function initialHtml(item) {
    const demo = qs('[data-catalog-demo]', item);
    const selector = captureSelectors[item.dataset.catalogItem];
    const examples = selector ? [qs(selector, demo)] : [...demo.children];
    return examples.filter(Boolean).map(formatExample).join('\n\n');
}

function showTokens(root) {
    const styles = getComputedStyle(root);
    const fluid = [];
    for (const row of qsa('[data-catalog-token]', root)) {
        const name = row.dataset.catalogToken;
        qs('[data-catalog-value]', row).textContent = styles.getPropertyValue(name).trim();
        row.querySelector('[data-catalog-swatch]')?.style.setProperty('background-color', `var(${name})`);
        const measure = row.dataset.catalogMeasure;
        if (measure) {
            const sample = qs('[data-catalog-computed]', row);
            const probe = document.createElement('span');
            probe.hidden = true;
            sample.after(probe);
            probe.style[measure] = `var(${name})`;
            fluid.push({ sample, probe, measure });
        }
    }

    const breakpoints = qs('[data-catalog-breakpoints]', root);
    for (const name of styles.getPropertyValue('--catalog-breakpoint-names').split(',').map((key) => key.trim()).filter(Boolean)) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = name;
        value.textContent = styles.getPropertyValue(`--catalog-breakpoint-${name}`).trim();
        row.append(term, value);
        breakpoints.append(row);
    }

    function measureTokens() {
        for (const { sample, probe, measure } of fluid) {
            sample.textContent = getComputedStyle(probe)[measure];
        }
    }
    measureTokens();
    window.addEventListener('resize', measureTokens);
}

export async function copyCode(clipboard, code) {
    try {
        await clipboard.writeText(code);
        return true;
    } catch {
        return false;
    }
}

export function initReference(root) {
    if (!root) return;
    const shell = root.closest('[data-app-shell]');
    const input = qs('[name="query"]', root);
    const items = new Map(qsa('[data-catalog-item]', root).map((item) => [item.id, item]));
    const links = qsa('[data-catalog-link]', shell);
    const groups = qsa('[data-catalog-nav-group]', shell);
    const categories = qsa('[data-catalog-category]', root);
    const empty = qs('[data-catalog-empty]', root);
    const status = qs('[data-catalog-status]', root);
    let composing = false;

    for (const snippet of qsa('[data-catalog-capture]', root)) {
        snippet.textContent = initialHtml(snippet.closest('[data-catalog-item]'));
    }
    showTokens(root);

    function filter() {
        let count = 0;
        for (const item of items.values()) {
            const hidden = !matchesQuery(item.dataset.catalogSearch, input.value);
            if (hidden && !item.hidden) {
                for (const dialog of item.querySelectorAll('dialog[open]')) dialog.close('close');
                if (item.contains(document.activeElement)) input.focus();
                const toast = item.querySelector('[data-toasts]');
                if (toast) initToasts(toast).clear();
            }
            item.hidden = hidden;
            if (!hidden) count++;
        }
        for (const link of links) {
            link.closest('[data-catalog-nav-item]').hidden = items.get(link.dataset.catalogLink).hidden;
        }
        for (const group of groups) group.hidden = !group.querySelector('[data-catalog-nav-item]:not([hidden])');
        for (const category of categories) category.hidden = !category.querySelector('[data-catalog-item]:not([hidden])');
        empty.hidden = count !== 0;
        status.textContent = normalized(input.value) ? `${count}件の項目` : '';
    }

    function updateLocation({ move = false, focus = false } = {}) {
        const id = hashId(window.location.hash);
        const item = items.get(id);
        if (item?.hidden) {
            input.value = '';
            filter();
        }
        for (const link of links) {
            if (link.dataset.catalogLink === id) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        }
        if (move && item) {
            item.scrollIntoView({ block: 'start' });
            if (focus && !root.closest('[inert]')) qs('h3', item).focus({ preventScroll: true });
        }
    }

    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => {
        composing = false;
        filter();
    });
    input.addEventListener('input', (event) => {
        if (!composing && !event.isComposing) filter();
    });

    qs('[data-catalog-clear]', root).addEventListener('click', () => {
        input.value = '';
        filter();
        input.focus();
    });

    window.addEventListener('hashchange', () => updateLocation({ move: true }));
    for (const link of links) {
        link.addEventListener('click', (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            // Let the drawer close and the native anchor update history first.
            requestAnimationFrame(() => {
                if (hashId(window.location.hash) === link.dataset.catalogLink) updateLocation({ move: true, focus: true });
            });
        });
    }

    root.addEventListener('click', async (event) => {
        const trigger = event.target.closest('[data-catalog-copy] button');
        if (!trigger) return;
        const block = trigger.closest('[data-catalog-code]');
        const message = qs('[data-catalog-copy-status]', block);
        message.textContent = '';
        const copied = await copyCode(navigator.clipboard, qs('code', block).textContent);
        message.textContent = copied ? 'コピーしました。' : 'コピーできませんでした。表示されたコードを選択してコピーしてください。';
    });

    filter();
    updateLocation({ move: true });
    if (document.readyState !== 'complete') {
        window.addEventListener('load', () => updateLocation({ move: true }), { once: true });
    }
}
