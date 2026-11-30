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

今回の実装は3画面の入口と開発基盤までです。共通画面枠、データ操作、UIカタログは [開発工程](docs/05_tasks.md) に記載しています。
