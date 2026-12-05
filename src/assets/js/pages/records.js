import sampleRecords from '../../../data/records-sample.json';
import { defaultState, listRecords, sampleList } from '../features/records/list.js';
import { initDataList } from '../ui/data-list.js';

export function initRecordLists(scope = document) {
    for (const root of scope.querySelectorAll('[data-record-list]')) {
        const { records, state } = sampleList(sampleRecords, root.dataset.recordList);
        initDataList(root, {
            state,
            clearState: defaultState,
            readFilters: (values) => ({
                keyword: String(values.get('keyword') ?? ''),
                status: String(values.get('status') ?? ''),
            }),
            getResult: (criteria) => listRecords(records, criteria),
        });
    }
}
