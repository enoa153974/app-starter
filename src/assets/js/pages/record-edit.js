import { getRecord, saveRecord } from '../data/records.js';
import { editChanges, editTarget, setEditValues, compareEdits } from '../features/records/edit.js';
import { initForm } from '../form-validation.js';
import { openDialog } from '../ui/dialog.js';
import { recordError } from './record-messages.js';

const root = document.querySelector('[data-record-edit]');
if (root) {
    const find = (name) => root.querySelector(`[data-edit-${name}]`);
    const form = root.querySelector('form');
    const fields = find('fields');
    const submit = fields.querySelector('[type="submit"]');
    const region = find('form');
    const loading = find('loading');
    const error = find('error');
    const retryRegion = find('retry');
    const retry = retryRegion.querySelector('button');
    const dirtyStatus = find('dirty');
    const conflict = find('conflict');
    const reload = find('reload').querySelector('button');
    const leaveDialog = find('leave').querySelector('dialog');
    const reloadDialog = find('discard').querySelector('dialog');
    const notices = ['success', 'failure', 'unchanged', 'waiting', 'navigation-failure'].map(find);
    const target = editTarget(window.location.search);
    const appBase = new URL('../../', window.location.href);
    let saved;
    let saving = false;
    let reading = false;
    let protectedPage = false;
    let approved = false;
    let destination;
    let retryOptions = {};

    function notify(kind, text) {
        for (const item of notices) item.hidden = !kind || !item.hasAttribute(`data-edit-${kind}`);
        if (text && kind) find(kind).querySelector('[data-notice-text]').textContent = text;
    }

    function dirty() {
        return Boolean(saved && Object.keys(editChanges(form, saved)).length);
    }

    function beforeUnload(event) {
        if (approved) {
            approved = false;
            return;
        }
        if (!saving && !dirty()) return;
        event.preventDefault();
        event.returnValue = true;
    }

    function syncDirty() {
        const changed = dirty();
        dirtyStatus.textContent = changed ? '未保存の変更があります' : '未保存の変更はありません';
        if ((changed || saving) === protectedPage) return;
        protectedPage = changed || saving;
        if (protectedPage) window.addEventListener('beforeunload', beforeUnload);
        else window.removeEventListener('beforeunload', beforeUnload);
    }

    function controls() {
        fields.disabled = !saved || reading || saving;
        submit.disabled = fields.disabled;
        submit.setAttribute('aria-busy', String(saving));
        region.setAttribute('aria-busy', String(reading || saving));
        reload.disabled = reading || saving;
        retry.disabled = reading;
    }

    function showError(cause, message) {
        error.querySelector('[data-state-title]').textContent = message ?? recordError(cause, 'レコードを取得できませんでした。');
        retryRegion.hidden = !target.id || ['NOT_FOUND', 'INVALID_ARGUMENT'].includes(cause?.code);
        error.hidden = false;
    }

    function showConflict(labels = []) {
        conflict.querySelector('[data-notice-text]').textContent = labels.length
            ? `競合する項目：${labels.join('、')}。保存を中止し、現在の入力を保持しました。`
            : '保存済みデータが更新されています。現在の入力を保持しています。';
        conflict.hidden = false;
    }

    async function refresh({ checkOnly = false, preserve = false } = {}) {
        if (reading || saving || leaveDialog.open || reloadDialog.open) return;
        reading = true;
        if (!checkOnly && !preserve) region.hidden = true;
        loading.querySelector('[data-state-title]').textContent = saved ? 'レコードを再取得しています。' : '編集対象を確認しています。';
        loading.hidden = false;
        error.hidden = true;
        notify(null);
        controls();
        try {
            const latest = await getRecord(target.id);
            if (checkOnly) {
                if (Object.keys(saved).some((key) => saved[key] !== latest[key])) showConflict();
                else conflict.hidden = true;
            } else {
                setEditValues(form, latest);
                saved = latest;
                region.hidden = false;
                conflict.hidden = true;
            }
        } catch (cause) {
            retryOptions = { checkOnly, preserve };
            if (!checkOnly && !preserve) saved = undefined;
            showError(cause);
        } finally {
            loading.hidden = true;
            reading = false;
            controls();
            syncDirty();
        }
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!saved || fields.disabled || saving || leaveDialog.open || reloadDialog.open || !form.checkValidity()) return;
        const changes = editChanges(form, saved);
        if (!Object.keys(changes).length) {
            syncDirty();
            notify('unchanged');
            return;
        }
        const focused = document.activeElement;
        saving = true;
        controls();
        syncDirty();
        notify(null);
        try {
            const latest = await getRecord(saved.id);
            const { conflicts, pending } = compareEdits(saved, changes, latest);
            if (conflicts.length) {
                showConflict(conflicts);
                return;
            }
            const updated = Object.keys(pending).length ? await saveRecord(saved.id, pending) : latest;
            setEditValues(form, updated);
            saved = updated;
            conflict.hidden = true;
            notify(Object.keys(pending).length ? 'success' : 'unchanged');
        } catch (cause) {
            notify('failure', recordError(cause, '変更を保存できませんでした。'));
        } finally {
            saving = false;
            controls();
            syncDirty();
            if (fields.contains(focused) && document.activeElement === document.body) focused.focus();
        }
    });

    initForm(form);
    form.addEventListener('reset', (event) => {
        if (saving || reading) {
            event.preventDefault();
            return;
        }
        setTimeout(() => {
            if (event.defaultPrevented) return;
            notify(null);
            syncDirty();
        }, 0);
    });
    for (const type of ['input', 'change']) form.addEventListener(type, () => {
        notify(null);
        syncDirty();
    });

    document.addEventListener('click', (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest('a[href]');
        if (!link || link.hasAttribute('download') || (link.target && link.target.toLowerCase() !== '_self')) return;
        const url = new URL(link.href, window.location.href);
        const here = new URL(window.location.href);
        if (!['http:', 'https:'].includes(url.protocol) || url.origin !== appBase.origin
            || !(url.pathname === appBase.pathname.slice(0, -1) || url.pathname.startsWith(appBase.pathname))) return;
        if (url.href.includes('#') && url.pathname === here.pathname && url.search === here.search) return;
        syncDirty();
        if (!saving && !dirty()) return;
        event.preventDefault();
        let opener = link;
        const shell = link.closest('[data-app-shell][data-drawer-open]');
        if (shell) {
            shell.querySelector('[data-app-close]').click();
            opener = shell.querySelector('[data-app-toggle]');
        }
        if (saving) {
            notify('waiting');
            return;
        }
        if (leaveDialog.open || reloadDialog.open) return;
        destination = url.href;
        openDialog(leaveDialog, opener);
    });

    leaveDialog.addEventListener('close', () => {
        const url = destination;
        destination = undefined;
        if (leaveDialog.returnValue !== 'confirm' || !url || saving) return;
        approved = true;
        try {
            window.location.assign(url);
            setTimeout(() => { approved = false; syncDirty(); }, 1000);
        } catch {
            approved = false;
            syncDirty();
            notify('navigation-failure');
        }
    });
    reload.addEventListener('click', () => {
        if (reading || saving || leaveDialog.open || reloadDialog.open) return;
        if (dirty()) openDialog(reloadDialog, reload);
        else void refresh({ preserve: true });
    });
    reloadDialog.addEventListener('close', () => {
        if (reloadDialog.returnValue === 'confirm') void refresh({ preserve: true });
    });
    retry.addEventListener('click', () => {
        if (reading || saving || leaveDialog.open || reloadDialog.open) return;
        if (retryOptions.preserve && !retryOptions.checkOnly && dirty()) openDialog(reloadDialog, retry);
        else void refresh(retryOptions);
    });

    if (target.missing) {
        loading.hidden = true;
        find('missing').hidden = false;
    } else if (target.invalid) {
        loading.hidden = true;
        showError(null, 'URLの編集対象の指定が不正です。');
    } else {
        void refresh();
        window.addEventListener('pageshow', (event) => {
            if (!event.persisted) return;
            approved = false;
            syncDirty();
            void refresh({ checkOnly: dirty() });
        });
    }
}
