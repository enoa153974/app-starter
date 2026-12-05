import { getRecord, saveRecord } from '../data/records.js';
import { editChanges, editTarget, setEditValues } from '../features/records/edit.js';
import { initForm } from '../form-validation.js';
import { recordError } from './record-messages.js';

const root = document.querySelector('[data-record-edit]');
if (root) {
    const form = root.querySelector('form');
    const formRegion = root.querySelector('[data-edit-form]');
    const fields = root.querySelector('[data-edit-fields]');
    const submit = fields.querySelector('[type="submit"]');
    const loading = root.querySelector('[data-edit-loading]');
    const missing = root.querySelector('[data-edit-missing]');
    const error = root.querySelector('[data-edit-error]');
    const notice = root.querySelector('[data-edit-notice]');
    const success = notice.querySelector('[data-edit-success]');
    const failure = notice.querySelector('[data-edit-failure]');
    const unchanged = notice.querySelector('[data-edit-unchanged]');
    const target = editTarget(window.location.search);
    let saved;
    let saving = false;
    let loadingRecord = false;

    function notify(message, text) {
        for (const item of [success, failure, unchanged]) item.hidden = item !== message;
        if (text) message.querySelector('[data-notice-text]').textContent = text;
    }

    function showError(text) {
        error.querySelector('[data-state-title]').textContent = text;
        error.hidden = false;
    }

    async function refresh() {
        if (loadingRecord || saving) return;
        loadingRecord = true;
        saved = undefined;
        fields.disabled = true;
        formRegion.hidden = true;
        loading.hidden = false;
        error.hidden = true;
        notify(null);
        try {
            saved = await getRecord(target.id);
            setEditValues(form, saved);
            fields.disabled = false;
            formRegion.hidden = false;
        } catch (cause) {
            showError(recordError(cause, 'レコードを取得できませんでした。'));
        } finally {
            loading.hidden = true;
            loadingRecord = false;
        }
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!saved || fields.disabled || saving || !form.checkValidity()) return;
        const changes = editChanges(form, saved);
        if (!Object.keys(changes).length) {
            notify(unchanged);
            return;
        }
        const focused = document.activeElement;
        saving = true;
        submit.disabled = true;
        fields.disabled = true;
        notify(null);
        try {
            const updated = await saveRecord(saved.id, changes);
            setEditValues(form, updated);
            saved = updated;
            notify(success);
        } catch (cause) {
            notify(failure, recordError(cause, '変更を保存できませんでした。'));
        } finally {
            saving = false;
            fields.disabled = false;
            submit.disabled = false;
            if (fields.contains(focused) && document.activeElement === document.body) focused.focus();
        }
    });
    initForm(form);
    form.addEventListener('reset', () => notify(null));
    form.addEventListener('input', () => notify(null));

    if (target.missing) {
        loading.hidden = true;
        missing.hidden = false;
    } else if (target.invalid) {
        loading.hidden = true;
        showError('URLの編集対象の指定が不正です。');
    } else {
        void refresh();
        window.addEventListener('pageshow', (event) => {
            if (!event.persisted || saving || loadingRecord) return;
            if (!saved || !Object.keys(editChanges(form, saved)).length) void refresh();
        });
    }
}
