# 業務画面とレコードAPIの接続

STEP 04-Bでは、同じタブ内のダッシュボード・一覧・詳細／編集をレコードの取得・更新APIへ接続します。各画面は独立したHTML入口を持ち、保存先へのアクセスは `data/records.js` が担当します。

| 画面 | 入口と初期化 | データの流れ |
| --- | --- | --- |
| ダッシュボード | `src/index.html` → `pages/dashboard.js` | 条件なしの `listRecords()` で全件を取得し、 `recordCounts()` で登録データ・確認待ち・完了を集計します。取得後にKPIを表示します。 |
| データ一覧 | `src/records/index.html` → `records-entry.js` → `pages/records.js` | ページ内の条件を `listRecords(criteria)` に渡し、 `recordRow()` で行に変換します。検索・ソート・ページ分割はAPI側で一度だけ実行します。 |
| 詳細／編集 | `src/records/edit/index.html` → `pages/record-edit.js` | URLからIDを読み、 `getRecord(id)` の結果をフォームへ反映し、変更した項目を `saveRecord(id, values)` に渡します。 |

`pages` は起動・状態・エラー表示と機能の接続、`features/records` は集計・行への変換・IDやフォーム値の処理、`data` は取得・保存、`ui` は一覧やフォームの共通表示と操作を担当します。

## 初期HTMLと一覧の同期・非同期

業務画面のVite生成HTMLには固定KPI値や一覧行、編集の固定値を入れません。取得中は状態表示を出し、一覧操作・編集フォームは取得成功後に有効になります。取得に失敗するとエラーを表示し、初期サンプルを取得結果として使いません。正常な0件ではKPIの0や一覧の空状態を表示します。

`initDataList()` は同期結果とPromiseの両方を受け取ります。カタログは既存のサンプルJSONと同期の表示用一覧関数を使い、保存データから独立しています。業務画面は `loadInitially` により起動時から取得を始めます。非同期取得には要求番号を付け、古い成功・失敗で最新の描画や操作状態が変わらないようにしています。

## レコードIDと編集画面

一覧の編集先は `./edit/` を使い、レコードIDは `URLSearchParams` で検索パラメータにエンコードします。たとえば `./edit/?id=sample-1` です。サブディレクトリへの配置でも相対遷移できます。サイドバーの詳細／編集リンクは `src/data/navigation.json` の構成に従い、IDなしで開くと一覧からの選択を案内します。

- **IDなし**は一覧への案内を表示します。
- **空・空白のみ・重複指定・制御文字入りなど**は不正なURLとして扱います。
- **有効な形式の存在しないID**は `NOT_FOUND` を表示します。

## 保存・リセット

`name`・`status`・`date`・`category`・`notes` の値は文字列、`active` はチェックボックスの `checked` から真偽値として扱います。フォームに取得値を入れるときに、 `defaultValue`・`defaultSelected`・`defaultChecked` も設定します。

送信時はネイティブの制約検証を通過した値から、取得時または直近の保存成功時と異なる項目だけを組み立てます。変更がなければ保存を呼びません。値を読み取ってから送信ボタンとフィールドセットを無効にして、二重送信と待ち時間中の編集を防ぎます。保存成功時は返されたレコードで比較・リセット基準を更新して編集画面に留まります。失敗時は基準と入力を保持し、同じ画面で利用者向けエラーを表示します。

フォームのリセットは取得時または直近の保存成功時の入力値に戻し、既存の検証処理がエラーを解除します。保存済みデータ全体の初期化にはデータAPIの `resetMockRecords()` を明示的に使います。

## JSの接続例

以下は `src/` 直下のページモジュールを想定した例です。ナビゲーションには既存の相対パスを使い、保存処理はクリックではなくフォームの検証済み送信から呼び出します。

```js
import { listRecords, getRecord, saveRecord } from './assets/js/data/records.js';
import { recordCounts, recordRow } from './assets/js/features/records/list.js';
import { editChanges, editHref, editTarget, setEditValues } from './assets/js/features/records/edit.js';
import { recordError } from './assets/js/pages/record-messages.js';

const { records: all } = await listRecords();
const metrics = recordCounts(all);

const { records, ...counts } = await listRecords({ status: 'pending', page: 1, pageSize: 5 });
const result = { ...counts, rows: records.map(recordRow) };
const pathToEdit = editHref('sample-1'); // 一覧ページからの相対パス

const target = editTarget(window.location.search);
const form = document.querySelector('form[data-form]');
const fields = form?.querySelector('[data-edit-fields]');
const status = document.querySelector('[data-edit-notice]');
if (form && fields && target.id) {
    try {
        let saved = await getRecord(target.id);
        setEditValues(form, saved);
        let saving = false;
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (saving || fields.disabled || !form.checkValidity()) return;
            const changes = editChanges(form, saved);
            if (!Object.keys(changes).length) return;

            saving = true;
            fields.disabled = true;
            try {
                saved = await saveRecord(saved.id, changes);
                setEditValues(form, saved);
            } catch (error) {
                if (status) status.textContent = recordError(error, '変更を保存できませんでした。');
            } finally {
                saving = false;
                fields.disabled = false;
            }
        });
        fields.disabled = false;
    } catch (error) {
        if (status) status.textContent = recordError(error, 'レコードを取得できませんでした。');
    }
}
```

新しい画面では、初期HTMLに取得待ちの表示と既存パーシャルを置き、ページの起動モジュールを読み込みます。データAPIから値を取得し、共通UIの表示形式に変換します。エラーは `code` を利用者向け文言に変換します。

## 履歴復帰とSTEP 04-C

`pageshow` の `persisted` が真の場合、ダッシュボードは再集計し、一覧はページ内の適用条件を維持して再取得します。編集は変更がない場合に再取得し、未保存値がある場合はフォーム値を保持します。リスナーは起動処理で一度だけ登録します。

STEP 04-Cで追加した再試行、未保存離脱確認、競合時の復帰の仕様は [画面の状態管理と操作保護](12_state_management.md) を参照してください。データは同じタブのセッションで共有されます。
