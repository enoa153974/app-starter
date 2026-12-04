# 基本UIの使い方

開発サーバーの `/ui-catalog/` で表示と操作を確認できます。下のコード例は、それぞれ既存のApp Shellを使うページの本文へ配置できます。HTMLだけで使う場合も共通の `style.scss` を読み込みます。

| コンポーネント | パーシャル（`src/partials/ui/`） | SCSS（`src/assets/scss/components/ui/`） | 主要トークン |
| --- | --- | --- | --- |
| ボタン | `button.hbs`、`button-content.hbs` | `_button.scss` | `--control-height`、`--main-color`、`--main-color-hover`、`--color-danger`、`--color-focus`、無効色 |
| カード | `card.hbs` | `_card.scss` | `--color-surface`、`--color-border`、`--radius-md`、`--space-r` |
| KPIカード | `kpi-card.hbs` | `_kpi-card.scss` | カードのトークン、`--font-size-page-title`、`--font-size-caption` |
| バッジ | `badge.hbs` | `_badge.scss` | Surface・Text・Primary・Info・Success・Warning・Danger、`--font-size-caption` |

## ボタン

`variant` は `primary`、`secondary`（既定）、`outline`、`ghost`、`danger`。 `size` は `small`、`medium`（既定）、`large`。標準高さに対してSmall・Largeは `--space-2xs` 分を加減します。長いラベルは折り返します。

`label` は表示名です。 `icon` には既存のSVGシンボル名、`iconPrefix` にはApp Shellの `shellId` を指定します。アイコンのみの場合は `accessibleLabel` を必ず渡します。 `fullWidth=true` で全幅、`disabled=true` で操作無効、`loading=true` で処理中を表示します。処理中の文言は `loadingLabel` で変更でき、既定は「処理中」です。

```handlebars
{{> ui/button label="変更を保存" variant="primary" type="submit"}}
{{> ui/button label="変更を保存" variant="primary" type="submit" loading=true}}
{{> ui/button label="データ一覧へ" href="./records/" variant="outline"}}
```

```html
<button type="button" class="c-button c-button--primary">
    <span class="c-button__labels">
        <span class="c-button__label">変更を保存</span>
        <span class="c-button__loading-label">処理中</span>
    </span>
</button>
<a class="c-button c-button--outline" href="./records/">データ一覧へ</a>
```

画面遷移はリンク、現在の画面での操作はボタンを使います。 `type` は `button` が既定で、`submit`・`reset` は明示します。実際の処理と結び付けるときは、開始と終了で `disabled` と `aria-busy` を同期し、元の無効状態も考慮します。操作結果や処理中の更新を通知するライブ領域はボタンの外に置きます。テキスト付きボタンは通常ラベルとLoadingラベルの両方が幅の計算に入るため、切り替え時に幅が変わりません。

リンクは `./records/`、`../`、`#summary`、`?page=2` のような相対参照、ルート相対パス、構文上有効な `https://`・`http://` URLを許可します。空白・制御文字・バックスラッシュを含むURL、プロトコル相対URL、その他のスキームは拒否します。検証対象はHandlebarsに渡したURLの形式です。リンク先の実在性や外部ドメインの信頼性は呼び出し側で確認します。サブディレクトリ配信では `./`・`../` で始まる相対URLを使い、HTMLで直書きする場合も同じ方針を適用してください。無効または不許可のリンクは `href` を持たない表示になります。Loadingを伴う操作には `button` を使います。

## カード

本文はパーシャルブロックに配置します。 `headerPartial`・`footerPartial` は開発者が定義したパーシャル名です。任意領域には見出しや操作を配置できます。カード内に複数の操作を置く場合は、それぞれにリンクやボタンを使います。

```handlebars
{{#*inline "record-preview-header"}}
<h2 class="c-card__title">データの状態</h2>
{{> ui/button label="一覧へ" href="./records/" variant="outline" size="small"}}
{{/inline}}
{{#*inline "record-preview-footer"}}
<small>静的なサンプルです。</small>
{{/inline}}
{{#> ui/card headerPartial="record-preview-header" footerPartial="record-preview-footer"}}
<p>確認待ちのデータがあります。</p>
{{/ui/card}}
```

```html
<article class="c-card">
    <header class="c-card__header"><h2 class="c-card__title">データの状態</h2></header>
    <div class="c-card__body"><p>確認待ちのデータがあります。</p></div>
    <footer class="c-card__footer"><small>静的なサンプルです。</small></footer>
</article>
```

## KPIカード

`label` と `value` を指定します。 `unit`、`description`、`icon`・`iconPrefix` は任意です。桁区切りや単位は表示する値の意味に合わせて呼び出し側で指定します。

```handlebars
{{> ui/kpi-card label="件数" value=0}}
{{> ui/kpi-card label="合計" value="12,345" unit="件" description="今月の集計"}}
```

```html
<article class="c-card">
    <div class="c-card__body">
        <dl class="c-kpi-card">
            <dt class="c-kpi-card__label">件数</dt>
            <dd class="c-kpi-card__metric"><span class="c-kpi-card__value">0</span></dd>
        </dl>
    </div>
</article>
```

## バッジ

`label` に状態名を指定します。 `variant` は `neutral`（既定）、`primary`、`info`、`success`、`warning`、`danger`。意味を判断できる文言を使います。

```handlebars
{{> ui/badge label="確認待ち" variant="warning"}}
```

```html
<span class="c-badge c-badge--warning">確認待ち</span>
```

案件配色はFoundationの `_setting.scss` で変更します。バッジはベースの状態色とSurface・Textから背景色と文字色を導出します。配色変更時はバッジの背景と文字、Primary・Dangerボタンの背景と文字、フォーカス枠を確認してください。
