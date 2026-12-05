import initialRecords from '../../../data/records-sample.json' with { type: 'json' };
import { categoryLabels, columns, defaultState, queryRecords, statuses } from '../features/records/list.js';

const storageKey = 'app-starter:records:v1';
const isString = (value) => typeof value === 'string';
const validId = (value) => isString(value) && value.trim().length > 0;
const isPositiveInteger = (value) => Number.isSafeInteger(value) && value > 0;
const isObject = (value) => value !== null && typeof value === 'object'
    && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const statusCodes = new Set(statuses.map(({ value }) => value).filter(Boolean));
const sortKeys = new Set(columns.filter(({ sortType }) => sortType).map(({ key }) => key));

function validDate(value) {
    if (value === '') return true;
    if (!isString(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const recordFields = {
    name: isString,
    status: (value) => statusCodes.has(value),
    category: (value) => isString(value) && Object.hasOwn(categoryLabels, value),
    date: validDate,
    quantity: (value) => value === null || Number.isFinite(value),
    notes: isString,
    active: (value) => typeof value === 'boolean',
};
const criteriaFields = {
    keyword: isString,
    status: (value) => value === '' || statusCodes.has(value),
    sortKey: (value) => value === '' || sortKeys.has(value),
    direction: (value) => value === 'ascending' || value === 'descending',
    page: isPositiveInteger,
    pageSize: isPositiveInteger,
};

function failure(code, message, cause) {
    return Object.assign(new Error(message, { cause }), { code });
}

function readRecords() {
    let stored;
    try {
        stored = globalThis.sessionStorage.getItem(storageKey);
    } catch (cause) {
        throw failure('READ_FAILED', 'レコードをストレージから読み込めません。', cause);
    }
    if (stored === null) {
        return initialRecords.map((record) => ({ notes: '', active: true, ...record }));
    }

    let records;
    try {
        records = JSON.parse(stored);
    } catch (cause) {
        throw failure('INVALID_STORED_DATA', '保存済みレコードのJSONが不正です。', cause);
    }

    const ids = new Set();
    const fields = Object.entries(recordFields);
    if (!Array.isArray(records) || !records.every((record) => {
        if (!isObject(record) || !Object.hasOwn(record, 'id') || !validId(record.id) || ids.has(record.id)
            || Object.keys(record).length !== fields.length + 1
            || !fields.every(([key, validate]) => Object.hasOwn(record, key) && validate(record[key]))) return false;
        ids.add(record.id);
        return true;
    })) {
        throw failure('INVALID_STORED_DATA', '保存済みレコードの項目またはIDが不正です。');
    }
    return records;
}

function validateFields(input, fields, label) {
    if (!isObject(input)) throw failure('INVALID_ARGUMENT', `${label}にはオブジェクトを指定してください。`);
    const validated = {};
    for (const key of Reflect.ownKeys(input)) {
        if (!Object.hasOwn(fields, key)) {
            throw failure('INVALID_ARGUMENT', `${label}に未対応の項目があります。`);
        }
        const value = input[key];
        if (!fields[key](value)) throw failure('INVALID_ARGUMENT', `${label}の ${String(key)} が不正です。`);
        validated[key] = value;
    }
    return validated;
}

function indexOfRecord(records, id) {
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) throw failure('NOT_FOUND', '指定されたレコードが存在しません。');
    return index;
}

function validateId(id) {
    if (!validId(id)) throw failure('INVALID_ARGUMENT', 'IDには空白だけでない文字列を指定してください。');
}

export async function listRecords(criteria = {}) {
    const filters = validateFields(criteria, criteriaFields, '一覧条件');
    const result = queryRecords(readRecords(), { ...defaultState, pageSize: undefined, ...filters });
    return { ...result, records: result.records.map((record) => ({ ...record })) };
}

export async function getRecord(id) {
    validateId(id);
    const records = readRecords();
    return { ...records[indexOfRecord(records, id)] };
}

export async function saveRecord(id, values) {
    validateId(id);
    const changes = validateFields(values, recordFields, '更新値');
    if (!Object.keys(changes).length) throw failure('INVALID_ARGUMENT', '更新項目を1件以上指定してください。');

    // Keep the read, update and write in one synchronous turn.
    const records = readRecords();
    const index = indexOfRecord(records, id);
    const updated = { ...records[index], ...changes };
    records[index] = updated;
    try {
        globalThis.sessionStorage.setItem(storageKey, JSON.stringify(records));
    } catch (cause) {
        throw failure('WRITE_FAILED', 'レコードをストレージに保存できません。', cause);
    }
    return { ...updated };
}

export async function resetMockRecords() {
    try {
        globalThis.sessionStorage.removeItem(storageKey);
    } catch (cause) {
        throw failure('WRITE_FAILED', '保存済みレコードを初期化できません。', cause);
    }
}
