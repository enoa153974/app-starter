import { readFileSync } from 'node:fs';

const sources = 'src/assets/js/';
const scss = 'src/assets/scss/';
const partials = 'src/partials/';
const init = (module, name, selector) => `import { ${name} } from '/${sources.slice(4)}${module}';
document.querySelectorAll('${selector}').forEach(${name});`;
const source = (partial, style, script) => [
    ...(partial ? [{ label: 'Handlebarsのソース', path: partials + partial + '.hbs' }] : []),
    ...(style ? [{ label: 'SCSSのソース', path: scss + style + '.scss' }] : []),
    ...(script ? [{ label: 'JavaScriptのソース', path: sources + script + '.js' }] : []),
];

const categories = [
    ['foundation', 'Foundation', 'assets/scss/foundation/README.md', [
        { id: 'colors', label: 'カラー / Color', description: '背景・本文・操作・状態表示の色。', tokens: 'color' },
        { id: 'typography', label: 'タイポグラフィ / Typography', description: 'フォント・文字サイズ・ウェイト・行高。可変サイズの適用値は現在のビューポート幅で計算します。', tokens: 'type' },
        { id: 'spacing', label: 'スペーシング / Spacing', description: '要素間・セクション・コンテナの余白。', tokens: 'space' },
        { id: 'radii', label: '角丸 / Radius', description: 'コントロールやカードなどの角丸。', tokens: 'radius' },
        { id: 'control-size', label: 'コントロールサイズ / Control size', description: 'ボタンや入力欄の高さとアプリ画面枠の寸法。', tokens: 'size' },
        { id: 'breakpoints', label: 'ブレークポイント / Breakpoint', description: 'media-queryは画面メディアのmax-widthを使い、指定幅と同じ場合も適用します。App Shellはlg以下でドロワー、固定列Gridはmd以下で1列になります。', keywords: 'responsive viewport 境界 画面幅', paths: source(null, 'foundation/_mixin') },
        { id: 'grid', label: 'Grid', description: 'カード・フォーム項目の列を揃えます。grid--2はビューポートがmd以下で1列になります。', paths: source(null, 'components/common/_grid'), capture: true },
        { id: 'stack', label: 'Stack', description: '縦並びに一定の間隔を付けます。l-stack--smは --space-s を使用します。', paths: source(null, 'layout/_stack'), capture: true },
        { id: 'cluster', label: 'Cluster', description: 'ボタン群などを横並びにし、親の幅に収まらなければ折り返します。', paths: source(null, 'layout/_cluster'), capture: true },
        { id: 'center', label: 'Center', description: '子を親の幅に対して中央配置します。 l-center__content は --container-sub-max-width で内容の最大幅を制御します。', paths: source(null, 'layout/_center'), capture: true },
        { id: 'switcher', label: 'Switcher', description: '見本のコンテナ幅が --layout-switch-threshold より狭くなると縦並びになります。ビューポートのブレークポイントとは別の基準です。', paths: source(null, 'layout/_switcher'), capture: true },
        { id: 'container', label: 'Container', description: '中央寄せの外枠を作り、 --container-max-width と --space-container で幅と左右の余白を管理します。', paths: source(null, 'layout/_container'), capture: true },
    ]],
    ['basic', '基本UI', 'docs/06_basic_ui.md', [
        { id: 'button', label: 'ボタン / Button', description: '操作を実行するボタンやページ移動のリンク。', keywords: 'action link loading disabled',
            notes: 'variantで5種類、sizeでsmall・largeを指定できます。既定は標準サイズ、typeはbuttonです。hrefは画面移動時に指定し、アイコンのみならaccessibleLabelを付けます。',
            capture: true, paths: source('ui/button', 'components/ui/_button') },
        { id: 'card', label: 'カード / Card', description: '関連する見出し・内容・操作をまとめます。',
            notes: '本文はパーシャルブロック、見出しとフッターはheaderPartial・footerPartialで省略できます。', capture: true, paths: source('ui/card', 'components/ui/_card') },
        { id: 'kpi-card', label: 'KPIカード / KPI Card', description: '件数や集計値を表示します。valueは0も表示できます。',
            notes: 'labelとvalueを指定します。unit、description、iconは任意です。', capture: true, paths: source('ui/kpi-card', 'components/ui/_kpi-card') },
        { id: 'badge', label: 'バッジ / Badge', description: 'テキストで状態や種別を表示します。',
            notes: 'labelを指定し、variantでneutral・primary・info・success・warning・dangerを選びます。既定はneutralです。', capture: true, paths: source('ui/badge', 'components/ui/_badge') },
    ]],
    ['forms', 'フォーム・入力', 'docs/07_form_ui.md', [
        { id: 'form', label: 'フォーム・入力 / Form and Input', description: 'フォームグループ、入力欄、選択肢、補足・エラーと標準の制約検証。',
            keywords: 'form-group input text number email tel url password date time textarea select checkbox radio toggle switch required optional validation 必須 任意 チェックボックス ラジオ トグル セレクト 無効 読み取り専用',
            notes: '入力欄とform-groupは同じidを使い、フォームが複数ある場合はフォームごとに接頭辞を変えます。送信処理は画面側で実装します。入力欄のtypeの既定はtextです。見本の送信・リセット結果は入力データを保存しません。',
            snippet: '{{#> components/form/form}}\n    {{#> components/form/form-group id="example-name" label="名称" required=true}}\n        {{> components/form/input id="example-name" name="name" required=true}}\n    {{/components/form/form-group}}\n    {{> ui/button label="送信" type="submit" variant="primary"}}\n{{/components/form/form}}',
            html: '<form class="c-form l-stack l-stack--sm" data-form>\n    <div class="c-form__group" id="example-name-field" data-form-group>\n        <label class="c-form__label" for="example-name">名称</label>\n        <input class="c-form__control" data-form-control id="example-name" name="name" type="text" required>\n    </div>\n    <button class="c-button c-button--primary" type="submit">送信</button>\n</form>',
            js: init('form-validation.js', 'initForm', '[data-form]'),
            paths: [...source('components/form/form', 'components/ui/_form', 'form-validation'),
                ...['form-group', 'input', 'textarea', 'select', 'choice', 'choice-group', 'field-messages'].map((name) => ({ label: name, path: partials + 'components/form/' + name + '.hbs' }))] },
        { id: "form-input", label: "フォームグループ・入力欄 / Form Group and Input", description: "ラベル・入力欄・補足を関連付けます。見本は数値入力です。", keywords: "number text email tel url password date time readonly disabled label", notes: "両パーシャルに同じidを渡します。nameは送信時の項目名です。typeに応じてmin・max・stepやminlength・maxlengthを使い分けます。エラーの更新はフォームの利用ガイドを参照してください。",
            capture: true, paths: source("components/form/input", "components/ui/_form") },
        { id: "form-textarea", label: "複数行入力 / Textarea", description: "備考や説明などの複数行テキストを入力します。", keywords: "メモ optional", notes: "id・nameを指定し、rowsで行数を調整します。入力値はvalueに渡します。",
            capture: true, paths: source("components/form/textarea", "components/ui/_form") },
        { id: "form-select", label: "セレクトボックス / Select", description: "決まった候補から1件を選びます。", keywords: "ドロップダウン option", notes: "optionsにvalue・labelを持つ要素を渡します。formExample.statusは見本のページコンテキストです。valueで初期選択を指定します。",
            capture: true, paths: source("components/form/select", "components/ui/_form") },
        { id: "form-choices", label: "チェックボックス・ラジオ / Checkbox and Radio", description: "複数選択にはチェックボックス、単一選択にはラジオを使います。", keywords: "choice options", notes: "id・name・label・optionsと選択肢のtypeを指定します。formExample.flags・modesは見本のページコンテキストです。グループごとにnameを分けます。",
            capture: true, paths: source("components/form/choice-group", "components/ui/_form") },
        { id: "form-switch", label: "トグルスイッチ / Toggle Switch", description: "有効・無効など二択の設定を切り替えます。", keywords: "switch checkbox", notes: "choiceのtypeにswitchを指定します。ラベルを操作可能にし、checkedで初期状態を指定します。",
            capture: true, paths: source("components/form/choice", "components/ui/_form") },
    ]],
    ['lists', '一覧', 'docs/08_list_ui.md', [
        { id: 'table', label: 'テーブル / Table', description: '見出しと行をネイティブテーブルに配置します。狭い幅ではテーブルの中だけを横スクロールできます。',
            keywords: '表 column row scroll', notes: 'idは一覧ごとに一意にし、captionで表の目的を示します。columnsとrowsの形式は利用ガイドを参照してください。',
            capture: true, paths: source('components/list/table', 'components/ui/_table') },
        { id: 'records-list', label: '検索・絞り込み・ページ移動 / Data List', description: '検索・絞り込み・ソート・ページネーション・件数表示・空状態を組み合わせます。',
            keywords: 'search filter sort pagination 数件 0件 ページ分割 件数 一覧',
            notes: 'rows・columnsに加え、フォームのID・選択肢・初期ページ情報をコンテキストで渡します。表示条件や結果の取得はページ側から渡します。元データなしと検索結果なしは区別されます。',
            js: `import { initDataList } from '/assets/js/ui/data-list.js';

// 同期・非同期の取得関数を渡す。結果の形式は docs/08_list_ui.md を参照。
export function mountList(root, initialState, getResult) {
    return initDataList(root, {
        state: initialState,
        clearState: initialState,
        readFilters: (values) => ({
            keyword: String(values.get('keyword') ?? ''),
            status: String(values.get('status') ?? ''),
        }),
        getResult,
        loadInitially: true,
    });
}`,
            paths: [...source('components/list/records-list', 'components/ui/_table', 'ui/data-list'), ...source('ui/pagination', 'components/ui/_pagination'), ...source('components/list/filters')] },
        { id: 'list-filters', label: '検索・絞り込み / Filters', description: '一覧内に検索入力と条件クリアを配置します。操作見本はデータ一覧の項目にあります。', noDemo: true,
            notes: 'フィルターの入力欄はパーシャルブロックで渡し、名前と値は一覧初期化時のreadFiltersで取得します。',
            code: '{{#> components/list/filters}}\n    {{#> components/form/form-group id="example-keyword" label="キーワード"}}\n        {{> components/form/input id="example-keyword" name="keyword"}}\n    {{/components/form/form-group}}\n{{/components/list/filters}}',
            paths: source('components/list/filters', 'components/ui/_form', 'ui/data-list') },
        { id: 'pagination', label: 'ページネーション / Pagination', description: '一覧の前後移動と現在ページを表示します。操作見本はデータ一覧の項目にあります。', noDemo: true,
            notes: 'itemsはpageとcurrent、またはgapの要素を配列で渡します。最初・最後ではpreviousDisabled・nextDisabledで移動ボタンを無効にします。スクリーンリーダーにはaria-currentで現在のページを伝えます。',
            code: '{{> ui/pagination items=items previousDisabled=previousDisabled nextDisabled=nextDisabled}}',
            paths: source('ui/pagination', 'components/ui/_pagination', 'ui/data-list') },
    ]],
    ['feedback', '操作補助・フィードバック', 'docs/09_feedback_ui.md', [
        { id: 'dialog', label: 'ダイアログ / Dialog', description: '確認や追加情報をネイティブのモーダルで表示します。',
            keywords: 'modal 確認 削除 escape',
            notes: 'idとtitleを指定し、必要に応じてfooterPartialを渡します。背景クリック終了は既定で無効です。結果はcloseイベントでreturnValueを読み、confirmのときだけ処理します。',
            snippet: '{{#> ui/dialog id="demo-dialog-info" title="情報"}}\n<p>この画面の使い方を説明します。</p>\n{{/ui/dialog}}',
            js: `import { openDialog } from '/assets/js/ui/dialog.js';

const dialog = document.getElementById('demo-dialog-info');
const opener = document.querySelector('[data-open-example]'); // 開くボタンに属性を付ける
opener?.addEventListener('click', () => openDialog(dialog, opener));`,
            capture: true, paths: source('ui/dialog', 'components/ui/_dialog', 'ui/dialog') },
        { id: 'tabs', label: 'タブ / Tabs', description: '同じ場所で複数の内容を切り替えます。',
            notes: 'id、label、tabs（key・labelとtextまたは登録済みpartial）を指定します。例のfeedbackTabsはページコンテキストで用意します。initialが見つからない場合は最初の有効なタブを選びます。矢印キー・Home・Endで移動し、Enter・Spaceで選択します。',
            capture: true, js: init('tabs.js', 'initTabs', '[data-tabs]'), paths: source('components/tabs', 'components/ui/_tabs', 'tabs') },
        { id: 'accordion', label: 'アコーディオン / Accordion', description: '補足情報をそれぞれ独立して開閉します。',
            notes: 'titleと本文を渡し、初期展開時はopen=trueを指定します。summaryはEnter・Spaceでも操作できます。',
            capture: true, paths: source('components/accordion', 'components/ui/_accordion') },
        { id: 'notice', label: 'インライン通知 / Notice', description: '入力のヒントや、ページに残す情報・成功・警告・エラーを表示します。',
            notes: 'toneで種類、kindで種別の表示名、textで本文を渡します。動的通知の読み上げは用途に応じて設定します。',
            capture: true, paths: source('ui/notice', 'components/ui/_notice') },
        { id: 'toast', label: 'トースト / Toast', description: '操作の結果などを一時的に通知します。',
            notes: '情報・成功は既定で自動終了、警告・エラーは手動終了です。重要な情報はページにも残します。',
            capture: true,
            js: `import { initToasts } from '/assets/js/ui/toast.js';

const root = document.querySelector('[data-toasts]');
if (root) {
    const toasts = initToasts(root);
    toasts.show('確認しました。', { tone: 'success' });
}`,
            paths: source('ui/toast', 'components/ui/_toast', 'ui/toast') },
        { id: 'steps', label: 'ステップ表示 / Steps', description: '現在の工程や進捗を伝えます。入力値と遷移条件は呼び出し側で管理します。',
            notes: 'labelとstepsを渡し、見本のfeedbackStepsはページコンテキストで用意します。現在の工程はcurrentにします。各要素にはnumber・label・stateを指定します。',
            capture: true,
            js: `import { renderSteps } from '/assets/js/ui/steps.js';

const root = document.querySelector('[data-steps]');
if (root) renderSteps(root, ['complete', 'current', 'pending', 'unavailable']);`, paths: source('ui/steps', 'components/ui/_steps', 'ui/steps') },
        { id: 'state', label: '状態表示 / State', description: '元データなし、検索結果なし、読み込み中、エラーを表示します。',
            keywords: 'empty no-results loading error 空状態 読み込み ローディング',
            notes: 'variant・titleを選び、descriptionは任意です。読み込み対象の領域にaria-busyを設定し、終了後に解除します。',
            capture: true, paths: source('ui/state', 'components/ui/_state') },
    ]],
    ['layout', '共通レイアウト', 'docs/03_architecture.md', [
        { id: 'app-shell', label: 'App Shell', description: 'サイドバーとヘッダーを配置し、メイン領域をスクロールさせる共通の画面枠。カタログ画面自体で動作を確認できます。',
            notes: 'shellIdは画面内で一意に指定します。appとnavigationはViteのページコンテキストから渡します。サイドバーを操作するページではmain.jsを読み込みます。',
            code: '{{#> layout/app-shell shellId="example" app=app navigation=navigation title="サンプル画面"}}\n    <p>ページの内容</p>\n{{/layout/app-shell}}\n<script type="module" src="/main.js"></script>',
            js: init('ui/app-sidebar.js', 'initAppSidebar', '[data-app-shell]'), paths: source('layout/app-shell', 'layout/_app-shell', 'ui/app-sidebar'), noDemo: true },
        { id: 'sidebar', label: 'サイドバー / Sidebar', description: 'ページまたはカタログ項目へ移動するナビゲーション。狭い画面ではドロワーになります。',
            notes: '通常はApp Shellからapp・navigation・shellIdが渡ります。カタログの折りたたみ設定は業務画面と独立しています。',
            code: '{{> layout/sidebar app=app navigation=navigation shellId=shellId}}', paths: source('layout/sidebar', 'components/common/_sidebar'), noDemo: true },
        { id: 'app-header', label: 'アプリヘッダー / App Header', description: '画面共通のヘッダー。サイドバー開閉と、右側の任意の情報・操作を配置します。',
            notes: 'App ShellにheaderActionsPartialを指定すると右側の内容を差し替えられます。',
            code: '{{> layout/app-header shellId=shellId}}', paths: source('layout/app-header', 'components/common/_app-header'), noDemo: true },
        { id: 'page-header', noDemo: true, label: 'ページヘッダー / Page Header', description: 'ページのタイトルと補足・主要操作をまとめます。',
            notes: 'titleは必須です。descriptionとactionsPartialは任意です。この画面の上部にある「UIカタログ」が実際のページ見出しです。',
            code: '{{> layout/page-header title="サンプル画面" description="ページの目的や補足をここに記載します。"}}',
            html: '<div class="c-page-header">\n    <div class="c-page-header__heading">\n        <h1 class="c-page-header__title">サンプル画面</h1>\n        <p class="c-page-header__description">ページの目的や補足をここに記載します。</p>\n    </div>\n</div>', paths: source('layout/page-header', 'components/common/_page-header') },
    ]],
];

const foundationPath = 'assets/scss/foundation/_variables-custom.scss';

const tokenUsage = {
    'main-color': '主要操作・選択中のナビゲーション',
    'main-color-hover': '主要操作のホバー',
    'main-color-light': '控えめな強調の背景',
    'bg-color': 'アプリの背景',
    'color-surface': 'カードとヘッダーの背景',
    'color-sidebar': 'サイドバーの背景',
    'color-border': '境界線',
    'text-color': '本文',
    'text-color-sub': '主要色の上に載る文字',
    'color-text-muted': '補足文・二次情報',
    'color-info': '情報',
    'color-success': '成功',
    'color-warning': '警告',
    'color-danger': 'エラー・危険操作',
    'color-focus': 'フォーカス枠',
    'color-overlay': 'ドロワー・モーダルの背景',
    'control-height': 'ボタンと入力欄の標準高さ',
    'layout-switch-threshold': 'Switcherのコンテナ幅の境界',
    'space-r': 'デスクトップの本文領域の余白',
    'space-s': 'ドロワー幅での本文領域の余白',
    'radius': 'ボタンと入力欄の角丸',
    'radius-md': 'カードの角丸',
};

function tokenGroup(name) {
    if (/^(?:.*-color(?:-\w+)?|color-.+)$/.test(name)) return 'color';
    if (/^(?:font-|line-height)/.test(name)) return 'type';
    if (/^(?:space-|base-gap|layout-switch)/.test(name)) return 'space';
    return name.startsWith('radius') ? 'radius' : 'size';
}

export function catalogContext(root) {
    const foundation = readFileSync(new URL(foundationPath, root), 'utf8');
    const tokens = Array.from(foundation.matchAll(/^\s*--([\w-]+):\s*(.+);\s*$/gm), ([, name, expression]) => ({
        name: '--' + name,
        usage: tokenUsage[name],
        sass: expression.match(/v\.\$([\w-]+)/)?.[1],
        color: tokenGroup(name) === 'color',
        measure: expression.includes('fluid(') ? 'fontSize' : name.startsWith('space-fluid-') ? 'paddingTop' : undefined,
        group: tokenGroup(name),
    }));
    const snippets = new Map();
    for (const [id] of categories) {
        const partial = readFileSync(new URL('partials/catalog/' + id + '.hbs', root), 'utf8');
        for (const [, key, code] of partial.matchAll(/\{\{!-- snippet:([\w-]+) --\}\}([\s\S]*?)\{\{!-- \/snippet:\1 --\}\}/g)) {
            const lines = code.trimEnd().split(/\r?\n/).slice(1);
            const indentation = Math.min(...lines.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length));
            snippets.set(key, lines.map((line) => line.slice(indentation)).join('\n').replace(/ demoAction="[^"]*"/g, ''));
        }
    }
    return {
        catalogApp: { name: 'UIカタログ' },
        catalogCategories: categories.map(([id, label, guide, items]) => ({
            id, label, partial: 'catalog/' + id,
            items: items.map((item) => ({
                ...item, mark: (item.label.includes(' / ') ? item.label.split(' / ')[1] : item.label).slice(0, 3),
                demo: item.noDemo ? null : item.id + '-demo',
                code: item.snippet ?? item.code ?? snippets.get(item.id),
                search: [label, item.label, item.description, item.keywords].filter(Boolean).join(' '),
                paths: [...(item.paths ?? []), { label: '利用ガイド', path: guide.startsWith('assets/') ? 'src/' + guide : guide }],
            })),
        })),
        catalogTokens: Object.fromEntries(['color', 'type', 'space', 'radius', 'size'].map((group) =>
            [group, tokens.filter((token) => token.group === group)])),
    };
}
