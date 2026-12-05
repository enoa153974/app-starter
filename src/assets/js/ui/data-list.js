const initialized = new WeakSet();
const badgeTones = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'];

export function paginationItems(page, pages) {
    if (!pages) return [];
    const numbers = [...new Set([1, page - 1, page, page + 1, pages])]
        .filter((value) => value >= 1 && value <= pages)
        .sort((a, b) => a - b);
    const items = [];
    for (const [index, value] of numbers.entries()) {
        const missing = value - numbers[index - 1];
        if (missing === 2) items.push({ page: value - 1 });
        if (missing > 2) items.push({ gap: true });
        items.push({ page: value, current: value === page });
    }
    return items;
}

export function listSummary({ total, count, first, last }) {
    return `全${total}件・結果${count}件・表示${count ? `${first}〜${last}件` : '0件'}`;
}

function renderRows(body, rowTemplate, rows, emptyTemplate) {
    const document = body.ownerDocument;
    if (!rows.length) {
        body.replaceChildren(emptyTemplate.content.cloneNode(true));
        return;
    }

    const fragment = document.createDocumentFragment();
    for (const { cells } of rows) {
        const row = rowTemplate.content.firstElementChild.cloneNode(true);
        for (const [index, cell] of cells.entries()) {
            const element = row.cells[index];
            if (cell.badge) {
                const badge = element.firstElementChild;
                const tone = badgeTones.includes(cell.tone) ? cell.tone : 'neutral';
                badge.className = `c-badge c-badge--${tone}`;
                badge.textContent = cell.text;
            } else if (cell.action) {
                if (typeof cell.href === 'string' && cell.href.startsWith('./') && !/[\\\p{Cc}]/u.test(cell.href)) {
                    element.querySelector('a')?.setAttribute('href', cell.href);
                }
            } else {
                let content = element.firstElementChild;
                if (cell.date && !cell.dateValue) {
                    content = document.createElement('span');
                    element.replaceChildren(content);
                } else if (cell.date) {
                    content.dateTime = cell.dateValue;
                }
                content.textContent = cell.text ?? '';
            }
        }
        fragment.append(row);
    }
    body.replaceChildren(fragment);
}

function renderPagination(nav, page, pages) {
    const document = nav.ownerDocument;
    const active = document.activeElement;
    const list = nav.querySelector('[data-list-pages]');
    const focusedPage = list.contains(active);
    const previous = nav.querySelector('[data-list-step="-1"]');
    const next = nav.querySelector('[data-list-step="1"]');
    previous.disabled = page <= 1;
    next.disabled = page >= pages;

    const items = paginationItems(page, pages).map((item) => {
        const li = document.createElement('li');
        if (item.gap) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '…';
            ellipsis.setAttribute('aria-hidden', 'true');
            li.append(ellipsis);
        } else {
            const button = previous.cloneNode(false);
            delete button.dataset.listStep;
            button.disabled = false;
            button.dataset.listPage = item.page;
            button.textContent = item.page;
            button.setAttribute('aria-label', `${item.page}ページ`);
            if (item.current) button.setAttribute('aria-current', 'page');
            li.append(button);
        }
        return li;
    });
    list.replaceChildren(...items);
    if (focusedPage || ([previous, next].includes(active) && active.disabled)) {
        list.querySelector('[aria-current="page"]')?.focus();
    }
}

export function initDataList(root, { state: initialState, clearState, readFilters, getResult, loadInitially = false, onError }) {
    if (!root || initialized.has(root)) return;
    const fields = root.querySelector('[data-list-fields]');
    const form = fields?.form;
    const size = root.querySelector('[data-list-size] select');
    const body = root.querySelector('[data-list-body]');
    const rowTemplate = root.querySelector('[data-list-row-template]');
    const emptyTemplate = root.querySelector('[data-list-empty-template]');
    const noResultsTemplate = root.querySelector('[data-list-no-results-template]');
    const pagination = root.querySelector('[data-list-pagination]');
    const summary = root.querySelector('[data-list-summary]');
    const loading = root.querySelector('[data-list-loading]');
    const error = root.querySelector('[data-list-error]');
    const retry = root.querySelector('[data-list-retry] button');
    if (!form || !size || !body || !rowTemplate || !emptyTemplate || !noResultsTemplate || !pagination || !summary) return;
    initialized.add(root);

    const state = { ...initialState };
    const sortButtons = [...root.querySelectorAll('[data-list-sort]')];
    let composing = false;
    let compositionTimer;
    let imeEnter = false;
    let request = 0;
    let hasResult = false;

    function setControls(enabled) {
        fields.disabled = !enabled;
        size.disabled = !enabled;
        for (const button of sortButtons) button.disabled = !enabled;
        if (!enabled) {
            for (const button of pagination.querySelectorAll('button')) button.disabled = true;
        }
    }

    function renderResult(result) {
        state.page = result.page;
        renderRows(body, rowTemplate, result.rows, result.total ? noResultsTemplate : emptyTemplate);
        summary.textContent = listSummary(result);
        for (const button of sortButtons) {
            const active = button.dataset.listSort === state.sortKey;
            const header = button.closest('th');
            if (active) header.setAttribute('aria-sort', state.direction);
            else header.removeAttribute('aria-sort');
            button.querySelector('[data-list-sort-indicator]').textContent = active
                ? (state.direction === 'ascending' ? '↑' : '↓')
                : '↕';
        }
        renderPagination(pagination, result.page, result.pages);
    }

    function render(clear = false) {
        const current = ++request;
        if (clear) {
            setControls(false);
            body.replaceChildren();
            summary.textContent = '';
        }
        if (loading) {
            loading.hidden = hasResult;
            body.inert = true;
            body.setAttribute('aria-busy', 'true');
            retry.disabled = true;
            if (hasResult) summary.textContent = '更新中です。表には直前の結果を表示しています。';
        }
        if (error) error.hidden = true;
        function finish() {
            if (!loading) return;
            loading.hidden = true;
            body.inert = false;
            body.setAttribute('aria-busy', 'false');
            retry.disabled = false;
        }
        function success(result) {
            if (current !== request) return;
            setControls(true);
            renderResult(result);
            hasResult = true;
            finish();
        }
        function failure(cause) {
            if (current !== request) return;
            setControls(false);
            body.replaceChildren();
            summary.textContent = '';
            hasResult = false;
            finish();
            if (error) error.hidden = false;
            onError?.(cause);
        }
        try {
            const result = getResult({ ...state });
            if (typeof result?.then === 'function') return Promise.resolve(result).then(success).catch(failure);
            success(result);
        } catch (cause) {
            failure(cause);
        }
    }

    form.addEventListener('compositionstart', () => {
        clearTimeout(compositionTimer);
        composing = true;
    });
    form.addEventListener('compositionend', () => {
        compositionTimer = setTimeout(() => { composing = false; }, 0);
    });
    form.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && (composing || event.isComposing || event.keyCode === 229)) {
            imeEnter = true;
            setTimeout(() => { imeEnter = false; }, 0);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (composing || imeEnter) return;
        Object.assign(state, readFilters(new FormData(form)), { page: 1 });
        render();
    });
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        Object.assign(state, clearState, { page: 1 });
        for (const control of form.querySelectorAll('[data-form-control]')) {
            control.value = clearState[control.name] ?? '';
        }
        size.value = String(state.pageSize);
        render();
    });
    size.addEventListener('change', () => {
        state.pageSize = Number(size.value);
        state.page = 1;
        render();
    });
    root.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button || !root.contains(button) || button.disabled) return;
        if (sortButtons.includes(button)) {
            const key = button.dataset.listSort;
            state.direction = key === state.sortKey && state.direction === 'ascending' ? 'descending' : 'ascending';
            state.sortKey = key;
            render();
        } else if (pagination.contains(button) && button.dataset.listPage) {
            const page = Number(button.dataset.listPage);
            if (page === state.page) return;
            state.page = page;
            render();
        } else if (pagination.contains(button) && button.dataset.listStep) {
            state.page += Number(button.dataset.listStep);
            render();
        }
    });
    if (loadInitially) void render(true);
    else setControls(true);
    return render;
}
