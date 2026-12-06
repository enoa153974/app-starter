# 一覧UIの使い方

## 表と列の幅を調整する

表は利用可能な幅に広がり、狭い画面では列の最小幅と折り返さない内容が収まる幅を確保します。収まらない部分は名前付きの `.c-table-scroll` 内を横スクロールします。ラッパーはキーボードでフォーカスできます。

- 表全体の最小幅を揃えたいときは、呼び出し元の要素で `--table-min-inline-size` に必要な長さを指定します。既定は `min-content` です。列数が少ない表には既定値から調整してください。
- 列の `wide: true` は共通の `c-table__cell--wide` を出力します。既定で `10em` の最小幅を確保し、同じ表の広幅列の値は `--table-column-min-inline-size` で調整できます。名称など、折り返しながら読む列に使います。
- 列の `nowrap: true` は `c-table__cell--nowrap` を出力します。短いステータス、日付、件数、操作ラベルなどに使います。長い文章や連続文字列には付けず、既定の折り返しを使ってください。
- 共通パーシャルに渡す `columns` の指定は、行の `cells` と動的描画用の `rowTemplate` にも同じ順序で渡します。一覧の実装では列定義を展開して共有しています。

```hbs
<div style="--table-min-inline-size: 28rem; --table-column-min-inline-size: 12em;">
    {{> components/list/table id="inventory" caption="在庫一覧" columns=columns rows=rows}}
</div>
```

たとえば `columns` に `{ key: 'item', label: '品目', wide: true }` と `{ key: 'quantity', label: '在庫数', numeric: true, nowrap: true }` を渡します。幅の値は案件側のスタイルで管理し、外部入力をインラインスタイルに展開しないでください。

開発サーバーの `/records/` に業務画面の見本、`/ui-catalog/` に基本テーブルと複数の独立した一覧があります。通常ビルドの入口は業務画面3つです。

## ファイルと引数

| ファイル | 役割と引数 |
| --- | --- |
| `src/partials/components/list/table.hbs` | `id`、`caption`、`columns`、`rows`、`emptyMessage`、任意の `rowTemplate`・`actionHref`・`actionLabel`・`actionPartial`。列定義の `key` は識別子、`label` は見出し。 `numeric` で右揃え、`sortType` でソートボタン、`direction` で初期 `aria-sort` を指定できます。 |
| `src/partials/components/list/table-row.hbs` | `cells` と `actionHref`。セルの `text`、`numeric`、`date`・`dateValue`、`badge`・`tone`、`action` を使用します。列とセルの順番・種類を揃えます。操作リンクはSTEP 03-Aのボタンで描画します。操作ボタンなどを配置する場合は登録済みの `actionPartial` を指定します。 |
| `src/partials/components/list/filters.hbs` | ブロックに既存フォームの入力欄を配置します。検索とクリアはネイティブボタンです。検索フォームは初期化まで無効にしてあります。 |
| `src/partials/ui/pagination.hbs` | `items`、`previousDisabled`、`nextDisabled`。各項目は `{ page, current? }` または `{ gap: true }`。 `paginationItems(page, pages)` で生成できます。 |
| `src/partials/components/list/records-list.hbs` | サンプル一覧の組み立て例です。 `vite.config.js` の `recordsView()` から列・行・選択肢・IDなどを受け取ります。 |
| `src/assets/scss/components/ui/{_table,_pagination}.scss` | 表、横スクロール領域、ページ操作のスタイルです。 |

## コピー用の例

Handlebarsの基本テーブルです。テンプレートのコンテキストに、たとえば `columns: [{ key: "name", label: "名称" }, { key: "quantity", label: "件数", numeric: true }]`、`rows: [{ cells: [{ text: "見本" }, { text: "0", numeric: true }] }]` を渡します。

```handlebars
{{> components/list/table id="inventory-example" caption="在庫一覧" columns=columns rows=rows emptyMessage="データがありません。"}}
```

同じ表をHTMLで使う例です。既存の `style.scss` を読み込むページに置きます。

```html
<div class="c-table-scroll" tabindex="0" role="region" aria-labelledby="inventory-html-caption">
    <table class="c-table">
        <caption id="inventory-html-caption">在庫一覧</caption>
        <thead><tr><th scope="col">名称</th><th scope="col" class="c-table__number">件数</th></tr></thead>
        <tbody><tr><td>見本</td><td class="c-table__number">0</td></tr></tbody>
    </table>
</div>
```

検索フォームとページネーションは次のように組み合わせます。操作可能な一覧全体のマークアップは `records-list.hbs` を参照してください。

```handlebars
{{#> components/list/filters}}
    {{#> components/form/form-group id="inventory-keyword" label="キーワード"}}
        {{> components/form/input id="inventory-keyword" name="keyword" value=""}}
    {{/components/form/form-group}}
{{/components/list/filters}}
{{> ui/pagination items=items previousDisabled=true nextDisabled=false}}
```

## 初期化とデータ処理

`src/assets/js/pages/records.js` の `initRecordLists(scope)` が一覧のルートを見つけ、ルートごとに `initDataList(root, { state, clearState, readFilters, getResult })` を呼びます。 `readFilters(FormData)` に検索条件の読み取り、`getResult(state)` にデータ処理を渡します。検索対象やステータスは `src/assets/js/features/records/list.js` にあります。フォーム名と選択肢を追加するときは、画面側の `readFilters` と抽出処理を合わせて更新します。

検索は検索ボタンまたはEnterで確定します。IME変換中のEnterは検索を実行しません。名称検索は前後の空白を除き、英字の大文字・小文字を区別せず、選択したステータスと組み合わせます。条件のクリアでは検索語・ステータス・ソートを解除し、初期表示件数の5件・1ページ目に戻します。

ソート列を追加するには、列定義に対応する値と `sortType`（`text`・`number`・`date`）を指定します。テキストは日本語ロケール、数値は数値、日付は `YYYY-MM-DD` を比較します。同値の順序は元の順序を維持し、未設定値は末尾に送ります。処理は検索、フィルター、ソート、ページ分割の順で、元データを書き換えません。表示件数は `pageSizes` と `defaultState.pageSize` で変更できます。検索・絞り込みの適用と表示件数変更は1ページ目へ戻し、範囲外のページは有効な範囲に補正します。

`src/data/records-sample.json` には架空の `id`・`name`・`status`・`date`・`category`・`quantity` が入っています。空文字・未設定は「—」、0は「0」と表示します。全件数と絞り込み後の件数を分け、0件の表示範囲は「0件」です。元データ0件は「データがありません」、抽出結果0件は「検索条件に一致するデータがありません」と表示します。

## 描画・アクセシビリティ・STEP 04

初期行と `template` は同じ行パーシャルを使います。動的描画はその行を複製し、文字列を `textContent` で設定します。表の操作リンクは開発者が用意した相対パスを使い、サンプルの各行は共通の詳細／編集見本を開きます。

複数一覧を置く場合は、各ルートとフォームを分け、キャプションやフィールドのIDに別の接頭辞を付けます。ネイティブの表・列見出しを使い、表のローカルスクロール領域に名前とフォーカスを付けています。ソートは `aria-sort`、ページは `aria-current="page"`、移動不可は `disabled` で示します。ページ番号の変更で操作中のボタンが消えた場合は現在ページへフォーカスを戻します。表はSurface・Background・Border・Text・Muted・Primary・Focusと既存の角丸・余白を参照します。

STEP 04ではページ側の `getResult` につなぐローカルデータの処理を、データアクセス層の結果取得に置き換えます。非同期化に伴う状態・競合の扱いはページ側で追加します。サーバーで検索やページ分割を行う場合も、表示には行・全件数・結果件数・ページ数・表示範囲を渡します。テンプレートと表示ルールは継続して利用できます。
