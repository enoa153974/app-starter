# 操作補助とフィードバックUIの使い方

開発サーバーの `/ui-catalog/` で実際の共通部品を確認できます。見本の操作結果はページ内で完結します。

| 部品 | 配置・主な引数 |
| --- | --- |
| ダイアログ | `src/partials/ui/dialog.hbs`。 `id`、`title`、任意の `closeOnBackdrop`・`footerPartial`。本文はパーシャルブロックです。 |
| タブ | `src/partials/components/tabs.hbs`。 `id`、`label`、`tabs`、任意の `initial`。各タブに `key`・`label` と `text` または登録済みの `partial`、任意の `disabled` を指定します。 |
| アコーディオン | `src/partials/components/accordion.hbs`。 `title`、任意の `open`、本文ブロック。 |
| インライン通知 | `src/partials/ui/notice.hbs`。 `tone`（info・success・warning・danger）、種類を伝える `kind`、任意の `title`・`text`・`icon`・`iconPrefix`・`actionsPartial`・`urgent`。 |
| トースト | `src/partials/ui/toast.hbs`。通知を表示する領域と項目テンプレートを出力します。表示はJSの `show()` から指定します。 |
| ステップ | `src/partials/ui/steps.hbs`。 `label`、`steps`。各工程は `number`・`label`・`state` と任意の `description`。 |
| 状態表示 | `src/partials/ui/state.hbs`。 `variant`（empty・no-results・loading・error）、`title`、任意の `description`・`icon`・`iconPrefix`・`actionsPartial`。 |

CSSは `src/assets/scss/components/ui/` の同名SCSSにあり、Surface、Background、Border、Text、Muted、Primary、Info、Success、Warning、Danger、Focus、角丸、余白を参照します。ダイアログの背景には既存の `--color-overlay` を使います。

## Handlebarsの例

`tabs` の入力例は `[{ key: "overview", label: "概要", text: "説明です。" }, { key: "details", label: "詳細", disabled: true }]` です。 `steps` は `[{ number: 1, label: "入力", state: "current" }, { number: 2, label: "確認", state: "pending" }]` のように渡します。

```handlebars
{{#*inline "example-dialog-footer"}}
<span data-dialog-result="cancel" data-dialog-initial>
    {{> ui/button label="キャンセル" type="button" variant="outline"}}
</span>
<span data-dialog-result="confirm">
    {{> ui/button label="確認" type="button" variant="primary"}}
</span>
{{/inline}}
<button type="button" id="example-open" class="c-button">確認を開く</button>
{{#> ui/dialog id="example-dialog" title="操作の確認" footerPartial="example-dialog-footer"}}
<p>選択した内容を確認してください。</p>
{{/ui/dialog}}

{{> components/tabs id="example-tabs" label="詳細表示" tabs=tabs initial="overview"}}
{{#> components/accordion title="補足を表示" open=true}}
<p>各項目を独立して開閉できます。</p>
{{/components/accordion}}
{{> ui/notice tone="info" kind="情報" text="入力のヒントです。"}}
{{> ui/toast}}
{{> ui/steps label="確認工程" steps=steps}}
{{> ui/state variant="empty" title="データがありません。" description="登録されたデータがない状態です。"}}
```

## HTMLの例

App Shellを利用するページに配置します。 `openDialog()` を使う場合は、 `data-dialog` と結果を示す属性を残します。

```html
<dialog id="example-dialog-html" class="c-dialog" data-dialog aria-labelledby="example-dialog-html-title">
    <div class="c-dialog__layout">
        <header class="c-dialog__header">
            <h2 id="example-dialog-html-title" class="c-dialog__title">情報</h2>
            <button type="button" class="c-button" data-dialog-result="close">閉じる</button>
        </header>
        <div class="c-dialog__body"><p>ダイアログの本文です。</p></div>
    </div>
</dialog>
<details class="c-accordion">
    <summary class="c-accordion__summary">補足情報</summary>
    <div class="c-accordion__body"><p>必要なときに開けます。</p></div>
</details>
<aside class="c-notice c-notice--warning">
    <p class="c-notice__kind">警告</p><p>変更内容を確認してください。</p>
</aside>
<div class="c-state c-state--error">
    <p class="c-state__title">データを表示できません。</p>
</div>
```

## JSの例

`src/` 直下のページモジュールからの例です。実際のファイル位置に合わせてimportを調整します。

```js
import { openDialog } from './assets/js/ui/dialog.js';
import { initTabs } from './assets/js/tabs.js';
import { initToasts } from './assets/js/ui/toast.js';
import { renderSteps } from './assets/js/ui/steps.js';

const dialog = document.querySelector('#example-dialog');
const opener = document.querySelector('#example-open');
opener.addEventListener('click', () => openDialog(dialog, opener));
dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'confirm') {
        // 確認後の処理をページ側で実行します。
    }
});
document.querySelectorAll('[data-tabs]').forEach(initTabs);
const notifications = initToasts(document.querySelector('[data-toasts]'));
const dismiss = notifications.show('確認しました。', { tone: 'success', duration: 6000 });
// ページ側で終了する場合は dismiss?.()。全件を終了する場合は notifications.clear()。
renderSteps(document.querySelector('[data-steps]'), ['complete', 'current']);
```

## 操作と状態の扱い

- **ダイアログ** — `returnValue` は `confirm`・`cancel`・`close`・`escape`・`backdrop` で区別し、開くたびに空文字へ戻します。実処理は `confirm` の場合だけ呼び出し側で実行します。危険な操作では `data-dialog-initial` をキャンセルボタンの親に付けます。閉じたら接続済みで有効な起動ボタンへ戻します。ネイティブのトップレイヤー・背景操作制限・フォーカス管理を使います。
- **タブ** — 左右キーで循環し、Home・Endで最初・最後の有効なタブへ移動します。Enter・Space・クリックで選択します。Tabでは選択中のタブを入口とし、フォーカスと選択を別々に管理します。初期指定が無効または存在しない場合は最初の有効なタブ、全件無効なら選択なしになります。タブセットの `id` とセット内の `key` は一意にします。
- **アコーディオン** — `open` で初期展開を指定し、`summary` をクリックするか、フォーカスしてEnter・Spaceで切り替えます。旧開閉JSはネイティブHTMLに移行しました。
- **通知** — 静的な補足は通常のマークアップで表示します。発生時に即時通知が必要な場合は `urgent=true` の既存領域を更新し、フォームエラーや一覧件数など既存の通知と同じ内容を重ねないようにします。
- **トースト** — Info・Successは既定6秒、Warning・Dangerは既定で手動終了です。 `duration` と `autoDismiss` で調整できます。ホバーとフォーカスのどちらかが残る間はタイマーを停止し、両方が外れたら残り時間から再開します。通知は最大3件で、追加できない場合は `show()` が `null` を返します。通知出現時はフォーカスを移さず、閉じる操作でフォーカス先が消える場合は隣の通知か起動元へ戻します。
- **重なり順** — トーストはApp Shellのワークスペース内に置きます。ドロワー表示中はワークスペースの既存 `inert` と表示制御に従います。ネイティブモーダルはトップレイヤーです。ワークスペースが操作不可、またはモーダルの背後にある場合はトーストの新規表示を見送ります。対応が必要な情報は、表示中のダイアログ内かページ内の通知で伝えます。
- **ステップ** — `pending`・`current`・`complete`・`unavailable` を渡します。現在の工程は一つにします。進む条件・入力値・保存の判断はページ側で管理します。カタログは各工程のDOMを維持して `hidden` だけを切り替えるので、戻っても入力値が残ります。
- **状態表示** — 読み込み時は更新対象の領域に `aria-busy="true"` を付け、終了時に `false` にするか属性を外します。完了通知を読み上げる場合は、更新対象の外にライブリージョンを置きます。一覧の初期HTMLと更新用の空行は同じ `components/list/empty-row` を使い、 `tr > td[colspan] > .c-state` を維持します。

STEP 04では、ページ側から取得・保存・削除の結果に応じて各部品を呼び出します。未保存離脱の確認はダイアログ、継続対応が必要な失敗はインライン通知や状態表示、一時的な成功通知はトーストで扱います。通信、再試行、ステップの検証は機能側に置きます。
