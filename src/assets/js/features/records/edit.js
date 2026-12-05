const fields = ['name', 'status', 'date', 'category', 'notes', 'active'];
const labels = { name: '名称', status: 'ステータス', date: '日付', category: '分類', notes: '備考', active: '有効状態' };

export function compareEdits(saved, changes, latest) {
    const conflicts = [];
    const pending = {};
    for (const [name, value] of Object.entries(changes)) {
        if (value === latest[name]) continue;
        if (saved[name] !== latest[name]) conflicts.push(labels[name]);
        else pending[name] = value;
    }
    return { conflicts, pending };
}

export function editHref(id) {
    return `./edit/?${new URLSearchParams({ id })}`;
}

export function editTarget(search) {
    const ids = new URLSearchParams(search).getAll('id');
    if (!ids.length) return { missing: true };
    const [id] = ids;
    if (ids.length !== 1 || !id.trim() || /[\p{Cc}\uFFFD]/u.test(id)) return { invalid: true };
    return { id };
}

export function setEditValues(form, record) {
    for (const name of fields) {
        const control = form.elements.namedItem(name);
        if (name === 'active') {
            control.defaultChecked = record[name];
            control.checked = record[name];
        } else {
            if (control.tagName === 'SELECT') {
                for (const option of control.options) option.defaultSelected = option.value === record[name];
            } else {
                control.defaultValue = record[name];
            }
            control.value = record[name];
        }
    }
}

export function editChanges(form, saved) {
    const changes = {};
    for (const name of fields) {
        const control = form.elements.namedItem(name);
        const value = name === 'active' ? control.checked : control.value;
        if (value !== saved[name]) changes[name] = value;
    }
    return changes;
}
