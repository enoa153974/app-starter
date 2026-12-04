# Foundation 設計ガイド

foundation は、このテンプレートの「設計の土台」です。

目的は、

- 案件ごとの差分を吸収する
- レイアウトとタイポグラフィの思想を固定する
- 自動化しすぎず、実務で調整しやすくする

ことです。

---

# 🎯 設計方針

## 1. 7割自動化 / 3割調整余地

この foundation は「完全自動化」を目指しません。

- よく変わるもの → settings で管理
- 構造そのもの → foundation に固定
- デザイン微調整 → コンポーネント側で対応

実務で一番重要なのは「調整しやすさ」です。

---

# 📂 構成と役割

## _variables.scss
Sass変数のデフォルト定義。

- container幅
- breakpoint
- fluidレンジ
- カラー
- フォント
- radius
- レイアウト高さ

すべて `!default` を付け、
settings から上書き可能にする。

⚠ 原則として直接編集しない。

---

## _setting.scss

案件ごとの差分を定義する場所。

ここで上書きする。

例：

@forward 'variables' with (
$container-max-width: 1100px,
$fluid-min-width: 640,
$fluid-max-width: 1280
);


案件が変わるときはここだけ触る。

---

## _variables-custom.scss

Sass変数を CSS変数として `:root` に出力する。

構造：

Sass変数 → settings上書き → CSS変数化

例：


--container-max-width: #{v.$container-max-width};
--font-size-xl: #{fluid(1.125rem, 1.5rem)};


---

## _mixin.scss

レイアウトやタイポグラフィ用のmixinを定義。

mixinは `settings` を参照する。

例：

- media-query
- fluid-font
- truncate
- flex系

設計は固定し、案件差分は持たせない。

---

## _function.scss

fluidなどの共通計算ロジックを定義。

例：


@function fluid($min, $max, $min-vw, $max-vw) { ... }


fluidレンジは settings に依存する。

---

# 🧠 タイポグラフィ設計

## フォントサイズの扱い

- `--font-size-*` は標準タイポスケール
- vw直書きはしない
- 可変サイズはfluidレンジと連動させる
- 特殊演出は fluid-font mixin を使用

---

## 使い分け

### 通常テキスト

font-size: var(--font-size-base);


### 見出し

font-size: var(--font-size-2xl);


### ヒーロー演出

@include fluid-font(28px, 64px);


---

# 🏗 レイアウト設計

## container幅

settingsで管理する。

ブランドや案件特性によって変える。

---

## breakpoint

variablesに定義し、settingsで上書き可能。

mixinは settings を参照する。

---

# 🎨 テーマ設計

カラー・フォントはSass変数化し、
CSS変数に変換する。

メリット：

- デザインテーマの一括変更が可能
- JSからも参照可能
- 将来的なダークモード対応も容易

---

# 🚀 実務での運用ルール

## カンプ再現案件
- 必要なら固定px指定OK
- トークンに縛られない

## LP制作
- トークン優先
- ヒーローはfluid活用

## 案件切替
- settingsのみ変更

---

# 📌 まとめ

foundation は

「設計を縛るもの」ではなく  
「設計を安定させるもの」。

- 変わるものは settings
- 構造は固定
- 微調整は自由

これがこのテンプレの思想。

## アプリ共通レイアウトのトークン

値を変更するときは、`_setting.scss` の既存の `@forward ... with (...)` 内にSass変数を指定します。`_variables.scss` は既定値、`_variables-custom.scss` はCSSへの出力を担当します。レイアウトやコンポーネントからは表のCSS変数を参照します。

### カラー

| Sass変数 | CSS変数 | 用途 | 初期値 |
| --- | --- | --- | --- |
| `$main-color` | `--main-color` | Primary。現在地・主要操作 | `#0F766E` |
| `$main-color-hover` | `--main-color-hover` | Primaryのホバー、淡色背景上の強調文字 | `#115E59` |
| `$main-color-light` | `--main-color-light` | 操作領域の淡いホバー背景 | `#F0FDFA` |
| `$bg-color` | `--bg-color` | アプリの背景 | `#F8FAFC` |
| `$surface-color` | `--color-surface` | ヘッダーとコンテンツ面 | `#FFFFFF` |
| `$sidebar-color` | `--color-sidebar` | サイドバー背景。既定でSurfaceを継承 | `#FFFFFF` |
| `$border-color` | `--color-border` | 境界線 | `#E2E8F0` |
| `$text-color` | `--text-color` | 本文・見出し | `#1E293B` |
| `$text-muted-color` | `--color-text-muted` | 説明・補足 | `#64748B` |
| `$text-color-sub` | `--text-color-sub` | Primary上の文字・アイコン | `#FFFFFF` |
| `$success-color` | `--color-success` | 成功状態 | `#15803D` |
| `$info-color` | `--color-info` | 情報・案内の状態 | `#1D4ED8` |
| `$warning-color` | `--color-warning` | 注意状態 | `#B45309` |
| `$danger-color` | `--color-danger` | エラー・危険な操作 | `#DC2626` |
| `$focus-color` | `--color-focus` | キーボードフォーカス。既定でPrimary hoverを継承 | `#115E59` |
| `$disabled-text-color` | `--color-disabled-text` | 無効な操作の文字・アイコン | `#64748B` |
| `$disabled-bg-color` | `--color-disabled-bg` | 無効な操作の背景 | `#F1F5F9` |
| `$overlay-color` | `--color-overlay` | ドロワー表示中のオーバーレイ | `#0F172A66` |

Primaryを変更すると、未指定のhoverは新しいPrimaryに黒を22%、lightは白を94%混ぜて算出します。関連色を固定したい場合は `$main-color-hover` と `$main-color-light` を個別に指定できます。指定の初期配色では白文字とPrimaryのコントラスト比は約5.47:1、hoverは約7.58:1です。配色変更時は両方の背景と文字の組み合わせ、淡色面上の文字、フォーカス枠を確認してください。明るいPrimaryを使う場合は `$text-color-sub` も調整します。

### タイポグラフィ・余白・サイズ

| Sass変数 | CSS変数 | 用途 | 初期値 |
| --- | --- | --- | --- |
| `$font-jp` | `--font-jp` | アプリのフォント | `system-ui`、OS標準フォント、日本語ゴシック、`sans-serif` |
| `$font-size-base` | `--font-size-base` | 本文 | `0.875rem`（14px） |
| `$font-size-caption` | `--font-size-caption` | 補足・注記 | `0.75rem`（12px） |
| `$font-size-page-title` | `--font-size-page-title` | ページタイトル | `1.5rem`（24px） |
| `$font-size-section-title` | `--font-size-section-title` | セクションタイトル | `1.125rem`（18px） |
| `$line-height-base` | `--line-height-base` | 本文行間 | `1.6` |
| `$space-3xs` | `--space-3xs` | 基本余白単位 | `4px` |
| `$space-r` | `--space-r` | デスクトップのコンテンツ余白、コンテンツ間隔、カード内余白 | `24px` |
| `$space-s` | `--space-s` | モバイルのコンテンツ余白 | `16px` |
| `$header-height` | `--header-height` | 共通ヘッダーの標準高さ | `56px` |
| `$control-height` | `--control-height` | 開閉ボタン、ナビ項目、今後のボタン・入力欄の標準高さ | `40px` |
| `$radius` | `--radius` | ボタン・ナビ項目の角丸 | `6px` |
| `$radius-md` | `--radius-md` | カード・コンテンツ面の角丸 | `8px` |
| `$sidebar-width` | `--sidebar-width` | 展開したサイドバーの幅 | `240px` |
| `$sidebar-collapsed-width` | `--sidebar-collapsed-width` | 折りたたんだサイドバーの幅 | `64px` |
| `$screen-lg` | — | ドロワーへの切り替え幅 | `992`（`media-query(lg)` で992px以下） |

remのpx換算はブラウザーのルート文字サイズが16pxの場合です。本文とページ見出しには表のトークンを使用し、既存の可変タイポグラフィは別のサイズ指定として引き続き利用できます。画面枠とコンテンツ面は境界線で区切ります。

案件設定の例です。既存の上書きブロック内の対応する項目を編集してください。

```scss
$main-color: #334155,
$main-color-hover: #1e293b,
$space-r: 28px,
$header-height: 60px,
$sidebar-width: 256px,
$screen-lg: 1024,
```
