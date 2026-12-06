# 新規プロジェクト開始ガイド

## 複製とGit

新規案件用のディレクトリとリポジトリを分け、スターター本体を参照用に残します。

| 開始方法 | 手順 |
| --- | --- |
| GitHubテンプレート | テンプレート設定が有効で、リポジトリの閲覧権限と複製先の作成権限がある場合に利用できます。`Use this template` から許可された所有者・組織で非公開リポジトリを作ります。既定ブランチの最新状態を使う場合は `Include all branches` をオフにします。新しいリポジトリは独立した履歴を持ち、それをcloneすると `origin` は新しいリポジトリを指します。 |
| GitHub Release ZIP | `v0.1.0` のReleaseが作成済みで閲覧権限がある場合に、`Source code (zip)` を取得します。タグに固定された内容を新しいフォルダに展開します。Git履歴や `origin` は含まれません。 |
| ローカルコピー | 対象版の追跡ファイルだけを新しいフォルダへコピーします。`.git`、`node_modules/`、`dist/`、実データ・秘密情報・環境固有ファイルはコピー対象から外します。Git履歴や `origin` は引き継がれません。 |

ZIP・ローカルコピーでは、複製先が既存リポジトリの配下にないことを確認してから `git init -b main` で履歴を始めます。リモートが必要なときは、複製先で `git remote add origin <案件のリモートURL>` を実行します。履歴を引き継ぐためにスターターを直接cloneした場合は、複製先で `git remote set-url origin <案件のリモートURL>` を実行します。

最初のpush前に `git rev-parse --show-toplevel`、`git status -sb`、`git remote -v` で、作業場所とpush先が新規案件のものか確認します。組織が許可した保存先を使い、業務ソース・データを許可なく個人のGitHubへ保存しないでください。

## 起動と案件設定

1. READMEの対応環境で `npm ci`、`npm run dev` を実行し、開発URLで3画面と `/ui-catalog/` を開きます。
2. `package.json` の `name` を案件名へ変更します。同じnpmで `npm install --package-lock-only --ignore-scripts --no-audit` を実行してルート情報を同期し、ロック差分をレビューします。依存バージョンに意図した変更がなければ、解決バージョンも維持されていることを確認します。最後に `npm ci` で照合します。
3. `src/data/app.json` の `name` と `logo` を設定します。たとえばロゴを `src/public/images/app-logo.svg` に置くと `"/images/app-logo.svg"` を指定できます。ナビのラベル・順序・画面パス・アイコンは `src/data/navigation.json` に記載します。
4. `_setting.scss` で案件の色・文字・余白・幅を設定し、カタログで実際の部品と確認します。[Foundationガイド](../src/assets/scss/foundation/README.md)
5. 利用者、業務フロー、対象外、画面遷移、データ項目と検証ルール、保存・権限の要件を案件資料に記録します。複製先の `AGENTS.md` には、参照資料、追加制約、承認者、検証条件を追記します。

## 画面・データを組み替える

- [UIカタログ](13_ui_catalog.md) で共通部品を選び、サンプルを案件の画面へ置き換えます。ページ追加時は `src/` にHTMLを追加し、`vite.config.js` の `build.rollupOptions.input` と、必要に応じてナビJSONを更新します。共通 `main.js` と画面固有のモジュールをHTMLから読み込み、相対リンクで接続します。
- 架空データの項目・ID・検証はデータアクセスガイドに従って変更します。同一オリジンに複数案件を置く場合は、レコードとサイドバー設定のストレージキーを案件別に分けます。画像ラッパーとパンくずSCSSは再利用候補として同梱されています。
- 将来APIやGASへ接続する場合は、データ層で取得・部分更新・エラー変換の境界を設計します。アクセス制御、入力検証、競合への原子的な対処は保存先側の要件として設計し、秘密情報をブラウザーへ配信しない構成にします。GASの画面配信や通信・認証は移行先で検証が必要です。[データアクセス](10_data_access.md)
- `npm run lint`、`npm run build`、`npm run preview` の順に最終確認し、直リンク、再読み込み、設定したロゴ、相対アセット、キーボード、失敗経路を確認します。[リリース前検証](15_release_validation.md)
