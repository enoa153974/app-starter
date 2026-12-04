# フォームUIの使い方

開発時は `/ui-catalog/`、通常画面は `/records/edit/` で確認できます。スタイルは `src/assets/scss/components/ui/_form.scss`、検証は `src/assets/js/form-validation.js` です。サンプルだけが `src/assets/js/form-demo.js` で確認結果を表示します。

## パーシャル

いずれも `src/partials/components/form/` にあります。真偽属性は真偽値の `true` で出力され、`false`・未指定で省略されます。値の `0`・空文字・`false` は初期値として出力されます。HTMLの値は文字列として扱われるため、たとえば数値入力に初期値を渡すときは数値または有効な数値文字列を指定してください。

| パーシャル | 呼び出し方と引数 |
| --- | --- |
| `form` | ブロックにフォームの内容と操作ボタンを配置します。 `demo=true` でサンプル初期化用属性を出力します。 |
| `form-group` | ブロックに単一の入力を配置します。 `id`、`label`、`required`、`optional`、`help`、`error`。内側でラベルを持つ `choice` では外側の `label` を省略します。 |
| `input` | `id`、`name`、`type`（既定 `text`）、`value`、`required`、`disabled`、`readonly`、`autocomplete`。テキスト系は `placeholder`、`minlength`、`maxlength`、`pattern`、`inputmode`。数値は `placeholder`・`inputmode` と `min`・`max`・`step`、日付・時刻は `min`・`max`・`step`。 |
| `textarea` | `id`、`name`、`value`、`required`、`disabled`、`readonly`、`placeholder`、`autocomplete`、`minlength`、`maxlength`、`rows`、`inputmode`。 |
| `select` | `id`、`name`、`value`、`options`、`required`、`disabled`、`autocomplete`。選択肢は `{ value, label, disabled?, selected? }` の配列。フォーム側の `value` を優先し、省略した場合は選択肢の `selected: true` を使います。初期選択は1件にします。 |
| `choice` | `id`、`name`、`label`、`type`（`checkbox`・`radio`・`switch`）、`value`、`checked`、`required`、`optional`、`disabled`。スイッチは `role="switch"` を持つチェックボックスです。 |
| `choice-group` | `id`、`name`、`label`、`type`（`checkbox`・`radio`）、`options`、`required`（ラジオグループ）、`optional`、`horizontal`、`disabled`、`help`、`error`、`describedBy`。選択肢は `{ value, label, checked?, disabled?, required? }`。派生IDを付け、同じフィールドセット内に共通エラーを1件だけ表示します。 |

個別入力には `help`・`error` と、追加の参照を渡す `describedBy` も指定できます。補足・エラーを出す場合、個別入力と `form-group` に同じ `id`・文言を渡します。 `requirement`・`field-messages` は内部で共有するパーシャルです。

## IDとname

フォームごとに接頭辞を決めます。たとえば `profile-name` のフィールドは、入力の `id="profile-name"`、ラッパーの `profile-name-field`、補足の `profile-name-help`、エラーの `profile-name-error` を使います。グループ `profile-mode` の選択肢は `profile-mode-option-1` から始まります。別フォームには別の接頭辞を使い、追加する `aria-describedby` の参照先も文書内で一意にします。 `name` は送信データのキーです。同じラジオグループや複数値を返すチェックボックスグループでは同じ名前を使います。ラジオは同一フォーム内で異なるグループ名を使います。

## Handlebars例

1列のフォームです。実際のフォームを配置するページでは、用途に応じて送信の処理を登録します。

```handlebars
{{#> components/form/form}}
    {{#> components/form/form-group id="profile-name" label="名称" required=true help="60文字以内で入力してください。"}}
        {{> components/form/input id="profile-name" name="name" type="text" required=true maxlength=60 help="60文字以内で入力してください。"}}
    {{/components/form/form-group}}
    {{#> components/form/form-group id="profile-note" label="備考" optional=true}}
        {{> components/form/textarea id="profile-note" name="note" rows=3 value=""}}
    {{/components/form/form-group}}
    <div class="l-cluster l-cluster--sm">
        {{> ui/button label="入力を送信" variant="primary" type="submit"}}
        {{> ui/button label="リセット" variant="outline" type="reset"}}
    </div>
{{/components/form/form}}
```

2列のフォームです。呼び出し元の `modeOptions` は、たとえば `[{ "value": "normal", "label": "標準", "checked": true }, { "value": "detail", "label": "詳細" }]` を渡します。

```handlebars
{{#> components/form/form}}
    <div class="grid grid--2 grid--gap-s">
        {{#> components/form/form-group id="settings-notify"}}
            {{> components/form/choice id="settings-notify" name="notify" type="checkbox" label="通知を受け取る" value="yes"}}
        {{/components/form/form-group}}
        {{#> components/form/form-group id="settings-active"}}
            {{> components/form/choice id="settings-active" name="active" type="switch" label="有効" checked=true value="yes"}}
        {{/components/form/form-group}}
    </div>
    {{> components/form/choice-group id="settings-mode" name="mode" type="radio" label="表示方法" options=modeOptions required=true horizontal=true}}
    {{> ui/button label="入力を送信" variant="primary" type="submit"}}
{{/components/form/form}}
```

## HTML例

以下は同じSCSSと検証JSで使える例です。状態を制御する属性はネイティブ要素に設定します。

```html
<form class="c-form l-stack l-stack--sm" data-form>
    <div class="grid grid--2 grid--gap-s">
        <div class="c-form__group" id="example-title-field" data-form-group>
            <label class="c-form__label" for="example-title">名称</label>
            <input class="c-form__control" id="example-title" name="title" type="text"
                data-form-control required aria-describedby="example-title-help">
            <p class="c-form__help" id="example-title-help">例として使う名称です。</p>
        </div>
        <div class="c-form__group" id="example-enabled-field" data-form-group>
            <label class="c-form__choice" for="example-enabled">
                <input class="c-form__choice-control" id="example-enabled" name="enabled"
                    type="checkbox" role="switch" value="yes" checked data-form-control>
                <span class="c-form__switch-track" aria-hidden="true"></span>
                <span>有効</span>
            </label>
        </div>
    </div>
    <div class="l-cluster l-cluster--sm">
        <button type="submit" class="c-button c-button--primary">入力を送信</button>
        <button type="reset" class="c-button c-button--outline">リセット</button>
    </div>
</form>
```

## 検証とエラー

`src/` 直下のページモジュールから初期化する例です。実際のファイル位置に合わせてimportの相対パスを調整してください。

```js
import { initForm, refreshFieldValidation, setFieldError } from './assets/js/form-validation.js';

const form = document.querySelector('[data-form]');
initForm(form);

const field = form.elements.namedItem('title');
const group = field.closest('[data-form-group]');

field.value = '';
refreshFieldValidation(field);

field.setCustomValidity('名称を確認してください。');
setFieldError(group, field.validationMessage);

// 独自エラーの原因が解消したときは、ネイティブ制約を再評価します。
field.setCustomValidity('');
refreshFieldValidation(field);
```

HTML標準が必須、メール・URL形式、パターン、文字数、範囲などを判定します。電話番号の書式を制限する場合は呼び出し側が `pattern` を指定します。検証時の `invalid` をフォームでキャプチャし、ブラウザーのメッセージをインラインに表示します。関連する入力の `aria-invalid`・`aria-describedby` を更新し、最初の無効な入力へ一度フォーカスします。各エラーにライブリージョンを付けず、フォーカス先から関連するエラーを読めるようにします。リセットでは、ブラウザーが初期値を復元した後にエラー表示とカスタム制約を解除します。補足や、外部から渡した既存の参照は維持します。

JSから値を変更しても `input`・`change` は自動では発生しません。必要なフィールドへ `refreshFieldValidation(control)` を呼び出してください。通常の送信経路で制約検証を実行する場合は `requestSubmit()` を使います。標準の文字数制約はプログラムで代入した値をユーザー入力と同じようには検査しないため、必要な検証は呼び出し側でも行います。

業務ルール・サーバーから返るエラーの判断は画面または機能側に置きます。`setFieldError(group, message)` は表示を更新します。ネイティブ送信も止める独自エラーには、対象入力の `setCustomValidity(message)` を併用し、解消時に空文字へ戻します。クライアント側の検証とは別に、サーバー側でも受信値を検証してください。

`disabled` はフォーカスと送信対象から外れます。 `readonly` は対応する入力で主に編集を制限し、フォーカスと送信値を維持します。ネイティブのラベル、`legend`、フォーカス枠を維持し、エラーには色と文言の両方を使います。

主なトークンは `--control-height`、`--radius`、`--color-surface`、`--color-border`、`--text-color`、`--color-text-muted`、`--main-color`、`--color-focus`、`--color-danger` と既存の無効色・余白・文字サイズです。案件別上書きはFoundationの `_setting.scss` を使います。
