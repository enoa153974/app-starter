import { listRecords } from '../assets/js/data/records.js';
import { recordRow } from '../assets/js/features/records/list.js';
import { editHref } from '../assets/js/features/records/edit.js';
import { initRecordsPage } from '../assets/js/pages/records.js';
import { recordError } from '../assets/js/pages/record-messages.js';

const root = document.querySelector('[data-record-list]');
if (root) {
    const error = root.querySelector('[data-list-error]');
    const refresh = initRecordsPage(root, {
        getResult: async (criteria) => {
            const { records, ...counts } = await listRecords(criteria);
            const rows = records.map((record) => {
                const row = recordRow(record);
                return { ...row, cells: row.cells.map((cell) => cell.action ? { ...cell, href: editHref(record.id) } : cell) };
            });
            return { ...counts, rows };
        },
        onError: (cause) => {
            error.querySelector('[data-state-title]').textContent = recordError(cause, '一覧を取得できませんでした。');
        },
    });
    root.querySelector('[data-list-retry] button').addEventListener('click', () => refresh?.());
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) refresh?.();
    });
}
