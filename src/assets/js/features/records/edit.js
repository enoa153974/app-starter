const fields = ['name', 'status', 'date', 'category', 'notes', 'active'];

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
