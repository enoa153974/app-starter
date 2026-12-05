export function recordError(error, fallback) {
    switch (error?.code) {
        case 'NOT_FOUND': return '指定されたレコードが見つかりません。';
        case 'INVALID_ARGUMENT': return '指定された内容を確認してください。';
        case 'INVALID_STORED_DATA': return '保存済みデータを読み取れません。';
        case 'READ_FAILED': return 'データを読み込めませんでした。';
        case 'WRITE_FAILED': return '変更を保存できませんでした。';
        default: return fallback;
    }
}
