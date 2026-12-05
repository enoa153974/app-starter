import { listRecords } from '../data/records.js';
import { recordCounts } from '../features/records/list.js';
import { recordError } from './record-messages.js';

const dashboard = document.querySelector('[data-record-dashboard]');
if (dashboard) {
    const metrics = dashboard.querySelector('[data-dashboard-metrics]');
    const loading = dashboard.querySelector('[data-dashboard-loading]');
    const error = dashboard.querySelector('[data-dashboard-error]');
    const retry = dashboard.querySelector('[data-dashboard-retry] button');
    const values = [...metrics.querySelectorAll('[data-kpi-value]')];
    let request = 0;
    let loaded = false;

    async function refresh() {
        const current = ++request;
        metrics.hidden = true;
        metrics.setAttribute('aria-busy', 'true');
        error.hidden = true;
        retry.disabled = true;
        loading.querySelector('[data-state-title]').textContent = loaded ? '集計を再取得しています。' : '集計を取得しています。';
        loading.hidden = false;
        try {
            const { records } = await listRecords();
            if (request !== current) return;
            const { total, pending, complete } = recordCounts(records);
            const counts = [total, pending, complete];
            for (const [index, value] of values.entries()) value.textContent = counts[index];
            metrics.hidden = false;
            loaded = true;
        } catch (cause) {
            if (request !== current) return;
            error.querySelector('[data-state-title]').textContent = recordError(cause, '集計を取得できませんでした。');
            error.hidden = false;
        } finally {
            if (request === current) {
                loading.hidden = true;
                metrics.setAttribute('aria-busy', 'false');
                retry.disabled = false;
            }
        }
    }

    void refresh();
    retry.addEventListener('click', () => void refresh());
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) void refresh();
    });
}
