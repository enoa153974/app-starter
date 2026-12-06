# レコードのデータアクセス

取得・部分更新はPromiseベースのAPIを使用します。Ver.0.1ではダッシュボード・一覧・詳細／編集がこのAPIに接続し、架空データを同じタブのセッション内で扱います。画面の実装は [画面接続ガイド](11_page_integration.md) と [操作保護ガイド](12_state_management.md) を参照してください。

| ファイル | 役割 |
| --- | --- |
| `src/data/records-sample.json` | STEP 03-Cから継承した42件の初期データ |
| `src/assets/js/data/records.js` | 取得・部分更新、ストレージの検証、エラーの変換、検証用の初期化 |
| `src/assets/js/features/records/list.js` | 純粋な一覧処理 `queryRecords` と表示用の `recordRow`、従来の同期一覧API |
| `src/assets/js/pages/`・`src/assets/js/ui/` | ページの起動・状態管理と、共通UIの描画・操作 |

依存方向はデータアクセス層から純粋な一覧処理です。 `features/records/list.js` はストレージやデータアクセスAPIを参照しません。ページはデータアクセスAPIを呼び出し、結果を表示用に変換してUIへ渡します。

## レコード

| 項目 | 型・許容値 |
| --- | --- |
| `id` | 一意の空白だけでない文字列。既存の `sample-1` などをそのまま使います。 |
| `name` | 文字列。空文字も型としては許容します。 |
| `status` | `pending`（確認待ち）、`complete`（完了） |
| `date` | `YYYY-MM-DD` の実在する暦日（0001〜9999年）、または未入力の空文字 |
| `category` | `general`（一般）、`other`（その他） |
| `quantity` | 有限の数値、または未設定を表す `null` |
| `notes` | 文字列。初期サンプルでは空文字 |
| `active` | 真偽値。初期サンプルでは `true` |

保存値がないときは初期JSONをコピーし、`notes: ''` と `active: true` を補います。保存済みスナップショットには全項目が必要です。型・コード・暦日・重複IDを確認します。名称の必須や、業務上の数量範囲などは機能側で判断します。

## APIと一覧条件

4関数はすべてPromiseを返します。 `listRecords(criteria?)` の結果は `{ records, total, count, page, pages, first, last }` です。

| 条件 | 既定と範囲 |
| --- | --- |
| `keyword` | 空文字。名称を検索し、前後の空白と英字の大文字・小文字を吸収します。 |
| `status` | 空文字で全ステータス。絞り込みは定義済みコードを指定します。 |
| `sortKey` | 空文字で元の順序。 `name`・`date`・`quantity` を指定できます。 |
| `direction` | `ascending`。降順は `descending` です。 |
| `page` | `1`。正の安全な整数。ページ分割時に末尾を超える指定は最後のページへ補正されます。 |
| `pageSize` | 省略でページ分割なし。指定する場合は正の安全な整数。画面の既存選択肢は5・10・20件です。 |

検索 → フィルター → ソート → ページ分割の順です。同値の順序は維持し、空・未設定値はソート時に末尾に置きます。 `total` は全件、`count` は抽出後の件数、`first`・`last` は抽出結果中の1始まりの範囲です。分割しない場合、正しい型の `page` が渡されても全件返し、`page=1`、結果ありなら `pages=1`、`first=1`、`last=count` です。0件は分割の有無にかかわらず `page=1`、`pages=first=last=0` です。未知の条件と不正な値は拒否します。

- `getRecord(id)` は既存レコードのコピーを返します。
- `saveRecord(id, values)` は既存レコードの部分更新を行い、書き込み成功後に更新結果のコピーを返します。許可項目は `id` 以外のレコード項目です。指定のない項目は維持します。 `id`、未知の項目、明示的な `undefined`、空の更新オブジェクトは拒否します。明示的な `null` は `quantity` でのみ許容します。 `0`・`false`・空文字は項目の型に従い、その値を保存します。
- `resetMockRecords()` はレコード専用キーを削除し、成功時は `undefined` で解決します。

## 保存・復元・初期化

キーは `app-starter:records:v1` です。キーが存在しない場合だけ初期データを使い、初回の読み取りでは書き込みません。キーに空文字が入っている場合は破損として扱います。保存のたびに最新のスナップショットを読み込み、対象1件を更新します。読み取りから書き込みまで途中に非同期処理を挟まず、更新値全体の検証が済んでから書き込みます。破損データや書き込み失敗時の既存値は保全します。

同じオリジン・同じタブのページセッションで、ページ遷移と再読み込みをまたいで保持されます。複数タブ間の同期、長期保存、未保存の入力、実データの保管には使いません。同じオリジンに別アプリを置く場合は `data/records.js` の `storageKey` の名前空間を案件別に変えてください。既存のキーを変更した場合、旧キーのデータはそのまま残ります。初期化は現行のキーだけに `removeItem` を行い、他のアプリのキーやサイドバー設定を維持します。

## エラー

標準の `Error` に `code` を付けます。ストレージからの例外など、原因があるときは `cause` に保持します。

| code | 発生条件 |
| --- | --- |
| `NOT_FOUND` | 取得または保存のIDに該当するレコードがない |
| `INVALID_ARGUMENT` | ID、一覧条件、部分更新の項目・値が不正 |
| `INVALID_STORED_DATA` | 保存値をJSONとして解析できない、または構造・型・IDが不正 |
| `READ_FAILED` | ストレージへのアクセス、またはスナップショットの読み取りに失敗 |
| `WRITE_FAILED` | 保存またはレコード用キーの削除に失敗 |

## JavaScriptの使用例

Viteのページモジュールで、ファイル位置に合わせて相対パスを調整してください。従来の同期版を併用するときは、同名の関数を別名でimportします。

```js
import {
    listRecords as fetchRecords,
    getRecord,
    saveRecord,
} from './assets/js/data/records.js';
import {
    listRecords as listDisplayRows,
    recordRow,
} from './assets/js/features/records/list.js';

// ダッシュボードの集計例
const { records: all } = await fetchRecords();
const pending = all.filter(({ status }) => status === 'pending').length;

// 一覧表示には既存テーブルの形式へ変換して渡す
const { records, ...counts } = await fetchRecords({ status: 'pending', page: 1, pageSize: 5 });
const tableResult = { ...counts, rows: records.map(recordRow) };

// 従来の同期版はViteの初期HTMLやカタログ用に利用できる
const initialTable = listDisplayRows(all, {
    keyword: '', status: '', sortKey: '', direction: 'ascending', page: 1, pageSize: 5,
});

// 詳細表示と部分更新。id はページ側で受け取ったレコードID
const record = await getRecord('sample-1');
try {
    await saveRecord(record.id, { notes: '', active: false });
} catch (error) {
    if (error.code === 'NOT_FOUND') {
        // ページ側で対象が存在しない場合の表示を行う
    } else {
        throw error;
    }
}
```

フォームの値はページ側で型変換します。数値欄の空文字は `null`、それ以外は有限の数値へ、チェックボックスは `checked` から真偽値へ変換します。未編集の項目は更新オブジェクトから省きます。たとえば現行の編集フォームには `quantity` 欄がないため、その値は維持します。画面のエラー処理はメッセージの比較を避け、 `error.code` で分岐します。

開発・検証で初期値へ戻すときは、開発サーバーのページで次を実行します。

```js
const { resetMockRecords, listRecords } = await import('/assets/js/data/records.js');
await resetMockRecords();
console.log((await listRecords()).total); // 42
```

GAS・HTTP APIなどに移行する場合は `data/records.js` のストレージ処理を差し替えます。検索・ソート・ページ分割を保存先で行う場合も、同じ結果の形とエラーコードに揃えます。Ver.0.1の保存先は架空データ用のプロトタイプです。長期保存・タブ間同期・実通信・新規登録・削除は将来の設計対象です。
