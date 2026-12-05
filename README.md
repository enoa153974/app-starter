# App Starter

Vite・Handlebars・SCSS・Vanilla JavaScriptで構成する汎用Webアプリ用スターターです。画面ごとにHTML入口を持ち、ページ内の操作と状態は各画面で扱います。

## 起動と検証

`package.json` の `engines` に記載したNode.jsとnpmを使用します。

```sh
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

開発サーバーは通常 `http://localhost:5173/`、ビルドのプレビューは通常 `http://localhost:4173/` で開きます。`npm run build` の出力先は `dist/` です。

| URL | HTML入口 |
| --- | --- |
| `/` | `src/index.html` |
| `/records/` | `src/records/index.html` |
| `/records/edit/` | `src/records/edit/index.html` |

ページを追加するときは `src/` 内にHTMLを置き、`vite.config.js` の `build.rollupOptions.input` に追加します。画面間のリンクは各HTMLからの相対パスを使います。共通の `head` パーシャルには `title` を明示して渡します。

## Foundation

案件ごとの色・余白・幅は `src/assets/scss/foundation/_setting.scss` で上書きします。既定値は `_variables.scss`、CSS変数の出力は `_variables-custom.scss` にあります。関数やmixinは `@use '@/assets/scss/foundation/import' as *;` で利用できます。

レイアウトには既存のコンテナ、stack、cluster、center、switcher、グリッドを利用できます。新しいクラスはBEMに沿って命名し、コンポーネントに `c-`、レイアウトに `l-`、ユーティリティに `u-` を使います。

DOM取得は `qs(selector, root)`・`qsa(selector, root)` を使います。依存や機能を追加する際は [開発規約](AGENTS.md) と [技術設計](docs/03_architecture.md) を参照してください。

## 共通レイアウトの設定

- アプリ名とロゴは `src/data/app.json` で設定します。`name` はサイドバーとブラウザータブに表示されます。`logo: null` では共通のラインアイコンを使います。ロゴを指定する場合は、たとえば `src/public/images/app-logo.svg` にファイルを置き、`"logo": "/images/app-logo.svg"` と設定します。
- ナビの表示名・順序・リンク先は `src/data/navigation.json` で調整します。`path` は `src/` から見たHTML入口で、たとえば `records/index.html` と指定します。`icon` は `src/partials/ui/app-icons.hbs` のアイコン名です。
- 配色・余白・文字・サイズの一覧と変更例は [Foundation設計ガイド](src/assets/scss/foundation/README.md) を参照してください。
- ページは `layout/app-shell` に `shellId`、`app`、`navigation`、`title` を渡し、本文をパーシャルブロックで指定します。説明が必要なページは `description` を渡します。共通ヘッダーとページヘッダーの操作は `headerActionsPartial` または `pageActionsPartial` に、登録済みのパーシャル名を指定します。ページ単位で最大幅が必要なら本文の親要素に設定します。

ボタン・カード・KPIカード・バッジは開発サーバーの `/ui-catalog/` で確認できます。通常ビルドの入口は業務画面3つです。引数と使用例は [基本UIの使い方](docs/06_basic_ui.md) を参照してください。

正式UIカタログは `npm run dev` で起動し、`http://localhost:5173/ui-catalog/` を開きます。デザイントークン、操作見本、組み込みコードを参照できます。新規画面を実装するときは、Codexへの依頼時も含め、カタログから既存の共通部品を探してください。掲載・更新手順は [UIカタログ利用ガイド](docs/13_ui_catalog.md) を参照してください。通常の本番成果物には含まれません。

入力欄と選択UIは開発サーバーの `/ui-catalog/` と詳細／編集画面で確認できます。属性、レイアウト、検証の使用例は [フォームUIの使い方](docs/07_form_ui.md) を参照してください。

テーブル、検索、ソート、ページ移動はデータ一覧と開発用カタログで確認できます。引数と事例は [一覧UIの使い方](docs/08_list_ui.md) を参照してください。

ダイアログ、タブ、アコーディオン、通知、ステップ、状態表示は開発用カタログで確認できます。引数・初期化方法・操作例は [操作補助とフィードバックUIの使い方](docs/09_feedback_ui.md) を参照してください。

架空レコードの取得・更新と開発用ストレージの仕様は [レコードのデータアクセス](docs/10_data_access.md) を参照してください。

ダッシュボード・一覧・詳細／編集の起動と画面間のデータ連携は [業務画面とレコードAPIの接続](docs/11_page_integration.md) を参照してください。

未保存の編集保護、再試行、競合時の復帰は [画面の状態管理と操作保護](docs/12_state_management.md) を参照してください。
