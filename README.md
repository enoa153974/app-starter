# App Starter

Ver.0.1は管理画面や小規模な業務アプリの開発を始めるためのスターターです。Vite・Handlebars・SCSS・Vanilla JavaScriptによるMPA構成で、ダッシュボード、一覧、詳細／編集のサンプルと、開発用UIカタログを備えます。

初回正式リリースのバージョンは `0.1.0`、リリースタグは `v0.1.0` です。複製方法は [新規プロジェクト開始ガイド](docs/14_project_setup.md) を参照してください。

## 起動

`engines` の指定は Node.js `^22.13.0 || ^24.0.0`、npm `^10.9.2 || ^11.0.0` です。今回の確認環境は Windows、Node.js 22.14.0、npm 10.9.2 です。ほかの組み合わせの実行結果は [リリース前検証](docs/15_release_validation.md) を参照してください。

```sh
npm ci
npm run dev
```

Viteが表示するURLを開きます。標準の開発URLは `http://localhost:5173/` です。開発サーバーとプレビューは手元の確認用です。既知の依存関係の指摘と対応状況は [リリース前検証](docs/15_release_validation.md) を参照してください。

```sh
npm run lint
npm run build
npm run preview
```

通常のビルドは `dist/` に業務3画面を出力します。プレビューの標準ポートは4173です。ディレクトリの直リンクには `index.html` を返せる静的配信を使います。

| URL | 入口 |
| --- | --- |
| `/` | ダッシュボード |
| `/records/` | 一覧 |
| `/records/edit/?id=sample-1` | 詳細／編集 |
| `/ui-catalog/` | UIカタログ。開発サーバーのみ |

## 案件への導入

複製して開発を始める手順は [新規プロジェクト開始ガイド](docs/14_project_setup.md) を参照してください。

- アプリ名・ロゴは `src/data/app.json`、ナビゲーションは `src/data/navigation.json` を設定します。ロゴの実ファイルは `src/public/` に置き、`logo: null` の場合は既定アイコンを表示します。
- 色・文字・余白・寸法は `src/assets/scss/foundation/_setting.scss` で上書きします。[Foundationガイド](src/assets/scss/foundation/README.md)
- UIは開発サーバーの `/ui-catalog/` で既存部品を探し、共通パーシャルと利用ガイドを参照します。Codexに新規画面を依頼する際も同じ資料を参照先にできます。
- 初期レコードは `src/data/records-sample.json` の架空データです。ページからは `src/assets/js/data/records.js` の取得・部分更新APIを呼び出します。保存先を変更する際は [データアクセスガイド](docs/10_data_access.md) を参照してください。

## ディレクトリ

| 場所 | 役割 |
| --- | --- |
| `src/index.html`、`src/records/` | MPAのHTML入口 |
| `src/partials/`、`src/assets/scss/` | 共通UIの構造、Foundation、画面のスタイル |
| `src/assets/js/{pages,features,data,ui}/` | 画面の接続、案件処理、保存先、共通UIの操作 |
| `src/data/`、`src/public/` | 設定・架空データ、案件別の公開アセット |
| `src/ui-catalog/` | 開発用カタログ |
| `docs/`、`AGENTS.md` | 設計・利用ガイド、開発規約 |

## ドキュメント

- [新規プロジェクト開始](docs/14_project_setup.md)・[開発規約](AGENTS.md)・[技術設計](docs/03_architecture.md)
- [基本UI](docs/06_basic_ui.md)・[フォーム](docs/07_form_ui.md)・[一覧UI](docs/08_list_ui.md)・[操作補助とフィードバック](docs/09_feedback_ui.md)・[UIカタログ](docs/13_ui_catalog.md)
- [データアクセス](docs/10_data_access.md)・[画面接続](docs/11_page_integration.md)・[状態管理と操作保護](docs/12_state_management.md)
- [リリース前検証](docs/15_release_validation.md)
- 当時の記録：[移植前分析](docs/01_analysis.md)・[当初要件](docs/02_requirements.md)・[初期UI設計](docs/04_components.md)・[当初の開発計画](docs/05_tasks.md)

## Ver.0.1の制約

架空データの更新は `sessionStorage` の同一タブ内に限ります。複数タブ同期、原子的な編集競合制御、未保存値の永続化・自動保存、新規登録・削除、一覧条件のURL復元、認証・権限管理、外部API・GAS接続は対象外です。実業務に使う場合は、案件のデータ保護・運用要件に沿った設計と検証が必要です。
