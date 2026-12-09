# HANBOX Apps

[HANBOX / RAM](https://irhn00-a11y.github.io/hanbox-apps/ram/) は、スマートフォンで遊べるワーキングメモリ練習ゲーム。ログイン不要。成績はプレイしたブラウザに保存され、JSONで出力できる。

## 開発と公開

- ゲーム本体は `docs/ram/index.html`。実行時の外部依存はゼロ。
- ローカルでは `python3 -m http.server 8000 --directory docs` を実行して `http://localhost:8000/ram/` を開く。
- ブラウザテストは Playwright と Chromium を用意して `node tests/ram-smoke.cjs` を実行する。引数に公開サイトのルートURLを指定すると公開後も同じ確認ができる。
- GitHub Pages の公開元は `main` の `/docs`。改修はブランチとPRで差分・検証結果を確認し、権限のある担当者がマージすると公開に反映される。復旧は該当コミットの取り消しをPRにする。
- 同意に基づく匿名の成績収集・分析は将来検討する。現在の成績データは端末のブラウザ内に保存する。

## 変更記録

- v0.2 回答後の正誤表示を2倍に延長。N-back は640 ms、並行処理の計算は600 ms、それ以外は800 ms。
- v0.1 公開用の初版。既存のゲームHTMLを `docs/ram/` に配置し、アプリ一覧とブラウザテストを追加。固定測定・採点・保存形式は既存の v0.1 を使用。
