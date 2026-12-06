import sampleRecords from '../../../data/records-sample.json' with { type: 'json' };
import { defaultState, listRecords, sampleList } from '../features/records/list.js';
import { initDataList } from '../ui/data-list.js';

function readFilters(values) {
    return {
        keyword: String(values.get('keyword') ?? ''),
        status: String(values.get('status') ?? ''),
    };
}

export function initRecordsPage(root, { getResult, onError }) {
    return initDataList(root, {
        state: defaultState, clearState: defaultState, readFilters, getResult, onError, loadInitially: true,
    });
}

export function initRecordLists(scope = document) {
    for (const root of scope.querySelectorAll('[data-record-list]')) {
        const { records, state } = sampleList(sampleRecords, root.dataset.recordList);
        initDataList(root, {
            state,
            clearState: defaultState,
            readFilters,
            getResult: (criteria) => listRecords(records, criteria),
        });
    }
}
