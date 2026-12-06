const collator = new Intl.Collator('ja', { sensitivity: 'base' });

export const statuses = [
    { value: '', label: 'すべてのステータス' },
    { value: 'pending', label: '確認待ち' },
    { value: 'complete', label: '完了' },
];
export const categoryLabels = { general: '一般', other: 'その他' };

export const pageSizes = [5, 10, 20].map((value) => ({ value, label: String(value) }));
export const defaultState = { keyword: '', status: '', sortKey: '', direction: 'ascending', page: 1, pageSize: pageSizes[0].value };

export function recordCounts(records) {
    return {
        total: records.length,
        pending: records.filter(({ status }) => status === 'pending').length,
        complete: records.filter(({ status }) => status === 'complete').length,
    };
}

export function sampleList(records, sample) {
    return {
        records: sample === 'empty' ? [] : sample === 'single' ? records.slice(0, 1) : records,
        state: { ...defaultState, keyword: sample === 'miss' ? '該当なしの見本' : '' },
    };
}

export const columns = [
    { key: 'name', label: '名称', sortType: 'text', wide: true },
    { key: 'status', label: 'ステータス', badge: true, nowrap: true },
    { key: 'date', label: '日付', date: true, sortType: 'date', nowrap: true },
    { key: 'category', label: '分類' },
    { key: 'quantity', label: '件数', numeric: true, sortType: 'number', nowrap: true },
    { key: 'action', label: '操作', action: true, nowrap: true },
];

export function queryRecords(records, state) {
    const keyword = state.keyword.trim().toLocaleLowerCase('ja');
    const queried = records.filter(({ name }) => (name ?? '').toLocaleLowerCase('ja').includes(keyword));
    const filtered = queried.filter(({ status }) => !state.status || status === state.status);
    const sortType = columns.find(({ key }) => key === state.sortKey)?.sortType;
    if (sortType) {
        filtered.sort((a, b) => {
            const left = a[state.sortKey];
            const right = b[state.sortKey];
            const leftEmpty = left == null || left === '';
            const rightEmpty = right == null || right === '';
            if (leftEmpty || rightEmpty) return Number(leftEmpty) - Number(rightEmpty);
            let order;
            if (sortType === 'number') order = left - right;
            else if (sortType === 'date') order = left < right ? -1 : Number(left > right);
            else order = collator.compare(left, right);
            return state.direction === 'descending' ? -order : order;
        });
    }

    const count = filtered.length;
    const pageSize = state.pageSize ?? Math.max(1, count);
    const pages = Math.ceil(count / pageSize);
    const page = state.pageSize === undefined ? 1 : Math.min(state.page, Math.max(1, pages));
    const offset = (page - 1) * pageSize;
    return {
        records: filtered.slice(offset, offset + pageSize),
        total: records.length, count, page, pages,
        first: count ? offset + 1 : 0,
        last: Math.min(count, offset + pageSize),
    };
}

export function listRecords(records, state) {
    const pageSize = pageSizes.some(({ value }) => value === state.pageSize) ? state.pageSize : defaultState.pageSize;
    const page = Math.max(1, Math.trunc(state.page) || 1);
    const { records: selected, ...counts } = queryRecords(records, { ...state, page, pageSize });
    return { rows: selected.map(recordRow), ...counts };
}

export function recordRow(record) {
    const status = statuses.find(({ value }) => value && value === record.status);
    return {
        cells: columns.map((column) => {
            const value = record[column.key];
            if (column.badge) return { ...column, text: status?.label ?? '未設定', tone: record.status === 'complete' ? 'success' : 'warning' };
            if (column.key === 'category') return { ...column, text: Object.hasOwn(categoryLabels, value) ? categoryLabels[value] : '—' };
            return { ...column, text: value == null || value === '' ? '—' : String(value), dateValue: column.date ? value : undefined };
        }),
    };
}
