# HANBOX Apps

[HANBOX / RAM](https://irhn00-a11y.github.io/hanbox-apps/ram/) は、スマートフォンで遊べるワーキングメモリ練習ゲーム。ログイン不要。成績はプレイしたブラウザに保存され、JSONで出力できる。

[MECHA CRAFT — FRONTIER](https://irhn00-a11y.github.io/hanbox-apps/mecha-craft/) は、町を発明で復旧する機械設計パズル。Three.js をCDNから読み込み、接続できない場合は簡易表示。進行はブラウザ内に保存する。

[漢字ノック](https://irhn00-a11y.github.io/hanbox-apps/kanji/) は、独自問題90問の漢検風読み練習。基礎・標準・難読の独自分類、10問・30問・全問、苦手復習、端末内履歴、JSON出力に対応。公式級対応ではない。

## 開発と公開

- RAM は `docs/ram/index.html`（外部依存なし）、MECHA CRAFT は `docs/mecha-craft/index.html`（Three.js CDN依存）、漢字ノックは `docs/kanji/index.html`（外部依存なし）。
- ローカルでは `python3 -m http.server 8000 --directory docs` を実行して `http://localhost:8000/ram/` を開く。
- ブラウザテストは Playwright と Chromium を用意して `node tests/ram-smoke.cjs` を実行する。引数に公開サイトのルートURLを指定すると公開後も同じ確認ができる。
- GitHub Pages の公開元は `main` の `/docs`。改修はブランチとPRで差分・検証結果を確認し、権限のある担当者がマージすると公開に反映される。復旧は該当コミットの取り消しをPRにする。
- 同意に基づく匿名の成績収集・分析は将来検討する。現在の成績データは端末のブラウザ内に保存する。

## 変更記録

- 漢字ノック v0.1 初版。90問、入力採点、復習、連続正解、履歴保存。問題データ検証および採点・出題・復習ロジック8項目確認済み。ブラウザ実機テストは未実施。

- MECHA CRAFT v0.7 公開用初版。試運転・落下を v0.6 比で約2倍速に調整し、着水後の3秒間は維持。JS構文確認済み、WebGL実機確認は未実施。

- v0.2 回答後の正誤表示を2倍に延長。N-back は640 ms、並行処理の計算は600 ms、それ以外は800 ms。
- v0.1 公開用の初版。既存のゲームHTMLを `docs/ram/` に配置し、アプリ一覧とブラウザテストを追加。固定測定・採点・保存形式は既存の v0.1 を使用。
