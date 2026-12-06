# 既存Web制作テンプレートの分析

この資料は移植前のWeb制作テンプレートの調査記録です。現行の構成と起動方法は [技術設計](03_architecture.md) と [README](../README.md) を参照してください。

## 対象と調査方法

対象は既存の `site/`。Vite・Handlebars・SCSS・Vanilla JavaScriptで構成された、LP・コーポレートサイト向けの制作テンプレートである。以下はソースと設定、READMEの静的レビューに基づく。既存環境でのビルド・Lint・ブラウザー操作は未検証。

## 現在の構成

| 場所 | 役割 |
|---|---|
| `vite.config.js` | `src` を開発ルートにし、Handlebarsのパーシャルとビルド時データ、`@` エイリアス、相対ベース、`dist` 出力を設定 |
| `package.json`、各Lint設定、`.prettierrc` | 開発・ビルド・プレビュー・品質チェック。Prettierは設定ファイルのみ |
| `src/index.html`、`src/about/index.html`、`src/service/index.html` | トップ・会社概要・サービスの入口。トップには共通UIの使用例を集約 |
| `src/main.js`、`src/counter.js` | `main.js` が共通SCSSとUIを起動。`counter.js` は参照されていないViteサンプル |
| `src/assets/js/` | DOMヘルパーと、フォーム、アコーディオン、ナビ、タブ、スライダーの動作 |
| `src/assets/scss/foundation/` | Sass既定値、案件設定、CSS変数出力、関数、mixin、グリッド、メディア設定 |
| `src/assets/scss/{base,layout,components,utility}/` | リセット、共通レイアウト、コンポーネント、単機能ユーティリティ。`style.scss` が読み込みを集約 |
| `src/partials/{layout,sections,components,ui}/` | ページ枠、販促セクション、複合UI、基本UI |
| `src/data/`、`src/public/images/` | ビルド時に使うJSON、サンプル画像とロゴ |

Foundationは `_variables.scss` の既定値を `_setting.scss` で上書きし、`_variables-custom.scss` からCSS変数を出力する。`_function.scss`、`_mixin.scss`、`_grid.scss` が共通計算と配置、`import.scss` がSassモジュールの公開窓口を担う。この分離を新スターターでも維持する。

## コンポーネントと移植判断

| 既存UI | 主な依存関係 | 判断 |
|---|---|---|
| `head`、`header`、`footer` | サイト情報、ナビJSON、ヘッダー用JS、共通SCSS | `head` を簡素化し、ヘッダーとナビをアプリ用に再設計 |
| `section`、`section-title`、`hero` | レイアウトSCSS。`hero` は画像と `cta-actions` を使用 | 見出しと配置の考え方を継承。ヒーローは除外 |
| ボタン、カード、画像ラッパー、グリッド | 共通SCSS。カードは画像ラッパーと全面リンク用ユーティリティを使用 | ボタン、カード、グリッドを継承。カード内に複数操作がある場合は個別リンクを使う |
| フォーム、フォームグループ | `@partial-block`、フォームSCSS、`form-validation.js`、`dom.js` | パーシャルの構成を継承し、初期化、入力検証、送信状態を改修 |
| タブ、FAQ、アコーディオン | パーシャル、SCSS、各UIのJSと `dom.js` | タブと折りたたみを汎用UIとして再実装。販促FAQは除外 |
| ページネーション、パンくず、ドロワー | ページネーションは固定HTML、パンくずはSCSSのみ、ドロワーはHTML雛形 | ページネーションとモバイルナビを必要な動作から設計。パンくずは画面階層が必要になった時点で追加 |
| `cta`、`cta-actions`、`feature-grid`、`feature-media`、`price-plan`、`price-table`、`logo-list` | 販促パーシャルとSCSS、料金JSON、公開画像 | 初期スターターから除外。表とカードの構造は参考にする |
| `voice-section`、`voice-card`、`slider` | `voices.json`、カード、見出し、jQuery、Slick | 除外。jQuery・Slickと関連CSS、グローバル代入も新プロジェクトから外す |

`stack`、`cluster`、`center`、`switcher`、グリッドmixin、視覚的に隠すユーティリティは、現行の使い方を確認して継承する。DOMヘルパーは取得・要素生成など、実際に共通利用する関数を残す。

## 移植前に確認する不整合

| 現状 | 新スターターでの処置 |
|---|---|
| `package.json` のSCSS Lint対象が `src/assets/styles/`。実体は `src/assets/scss/` | 実ディレクトリを対象にし、CSS・HTML・JSそれぞれの実行を確認 |
| `/about/` と `/service/` がViteのビルド入口に未指定。ロゴ指定と公開画像の置き場所も不一致 | 新しい3ページをビルド入口に明示し、生成HTML、画面間リンク、配信先で解決されるアセットURLを確認 |
| `site.json` がHandlebarsに未登録。ナビや料金プランにもパーシャル引数と内部参照の不一致がある | パーシャルが必要とする引数を明示し、呼び出し側と一致させる |
| フォーム側が `qs`・`qsa` の引数を逆順に渡している。対象は最初のフォームのみで、一部のサンプル入力に `name` がない | `qs(selector, root)`・`qsa(selector, root)` に統一し、フォーム単位で初期化。送信値は `name` で揃える |
| `toggleClass()` が、`force` を省略した場合も第2引数を渡す。ハンバーガーの状態反転が機能しない | UIの状態を明示的に更新する。ヘルパーを残す場合は、反転と明示設定の両方を確認 |
| タブが未起動でIDが重複し得る。タブとアコーディオンが文書全体を操作する | ルート単位で初期化し、IDと選択・展開状態を各インスタンスで管理 |
| `fluid()` が固定幅を参照し、案件設定の幅の変更が反映されない。JSにも独立した `768` の判定がある | `fluid()` は案件設定を参照する。レスポンシブ表示はCSSを基本にし、JS側にも同じ境界値を手書きする構成を避ける |
| `section`・`card`・`tabs` にHTMLをそのまま展開する箇所がある | HTML構造はパーシャルブロックや `<template>` に置き、外部データはテキストとして設定 |
| READMEのパス・ファイル名が実体と異なる。Nodeバージョン指定とロックファイルがない | 新しいREADMEを実装と照合し、利用するNodeバージョンと依存関係を固定 |
