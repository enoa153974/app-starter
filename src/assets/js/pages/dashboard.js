import { listRecords } from '../data/records.js';
import { recordCounts } from '../features/records/list.js';
import { recordError } from './record-messages.js';

const dashboard = document.querySelector('[data-record-dashboard]');
if (dashboard) {
    const metrics = dashboard.querySelector('[data-dashboard-metrics]');
    const loading = dashboard.querySelector('[data-dashboard-loading]');
    const error = dashboard.querySelector('[data-dashboard-error]');
    const values = [...metrics.querySelectorAll('[data-kpi-value]')];
    let request = 0;

    async function refresh() {
        const current = ++request;
        metrics.hidden = true;
        error.hidden = true;
        loading.hidden = false;
        try {
            const { records } = await listRecords();
            if (request !== current) return;
            const { total, pending, complete } = recordCounts(records);
            const counts = [total, pending, complete];
            for (const [index, value] of values.entries()) value.textContent = counts[index];
            metrics.hidden = false;
        } catch (cause) {
            if (request !== current) return;
            error.querySelector('[data-state-title]').textContent = recordError(cause, '集計を取得できませんでした。');
            error.hidden = false;
        } finally {
            if (request === current) loading.hidden = true;
        }
    }

    void refresh();
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) void refresh();
    });
}
