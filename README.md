# 厳選クエスト

横スクロールのオートバトル・ローグライト（ブラウザで遊べる、単一HTML）。
主人公が右へ自動で進み、自動で戦い、レベルアップ・宝箱・祠で出る「2択の強化」を選びながら、最奥の黒竜を目指します。
1回の冒険が終わるとスコアがポイントになり、ホームでそのポイントを使って「強化の候補を解放」し、ON/OFF を自由に切り替えて **出てくる強化を厳選** していきます。

- 強化は約950種（レアリティなし。マイナス効果も普通の候補）。数値は 1,000 → 100万 → 10億 → 1兆 → 指数表記 まで膨らみます。
- 画面はスマホ横・縦、PC（大きい横画面は自動で拡大）に対応。
- セーブは `localStorage`（キー `shusha-save-v1`）。

## 遊ぶ

`index.html` をブラウザで開くだけです（ビルド済み・外部ファイル不要。フォントのみ Google Fonts を使用し、無くても動きます）。
GitHub Pages にする場合は、リポジトリの Settings → Pages で `main` ブランチ / ルートを指定してください。

## ディレクトリ

| パス | 内容 |
| --- | --- |
| `index.html` | ビルド結果（これだけで動く） |
| `src/core.js` | ゲームルール（強化の生成、戦闘、難易度 `TUNE`、ポイント計算）。DOM に依存しない純粋なロジック |
| `src/art.js` | 描画（背景、キャラ、敵、演出） |
| `src/ui.js` | 画面（ホーム、強化の管理、図鑑、戦闘、選択） |
| `src/sfx.js` | WebAudio で合成した効果音 |
| `src/head.html` | HTML / CSS |
| `src/assets.js` | 画像を base64 で埋め込んだもの（`tools/atlas.py` が生成） |
| `assets/icons/` | アプリアイコン（512/192/180/32px。`index.html` には180と32を埋め込み済み） |
| `assets/sprites/` | 元になる画像（主人公、敵、宝箱、アイコン、枠、ロゴ、背景、タイトル絵、鷹） |
| `tools/build.py` | `src/*` を1枚の `index.html` にまとめる |
| `tools/atlas.py` | `assets/sprites/*` から `src/assets.js` を作る |
| `tools/cut.py` | 参考画像のスプライトシートから個別画像を切り出した時のスクリプト（元画像は含まれません） |
| `tools/sim/` | 難易度調整用の自動プレイ・シミュレーション（Node.js） |
| `tests/e2e/` | Playwright での画面確認スクリプト |

## 更新のお知らせ

公開先（GitHub Pages など）に新しい版を載せると、遊んでいる人の画面に「アップデートがあります［更新］」が出ます。
`python3 tools/build.py` が、ビルドのたびに `index.html` へ版の刻印を入れ、同じ刻印を `version.json` に書き出します。**`index.html` と `version.json` は必ず一緒にコミット**してください。

- 自動では再読み込みしません。冒険中に押した場合は「進行は失われます」と確認します。
- セーブ（`localStorage` のキー `shusha-save-v1`）は更新しても残ります。セーブの形式を変えるときは、古いセーブも読み込めるようにしてください。

## ビルド

```bash
pip install pillow
python3 tools/atlas.py   # 画像を変えたときだけ（src/assets.js を再生成）
python3 tools/build.py   # index.html を生成
```

## 難易度の確認

自動プレイで「初クリアまでに何回かかるか」を見積もれます（目標は中央値でおよそ40回）。

```bash
cd tools/sim
node camp.js '[{}]' 100
```

難易度は `src/core.js` の `TUNE`（敵の強さの曲線、ボス倍率、ポイント式）で調整します。`python3 tools/sim/tune.py <倍率> <base> <mul>` でも変更できます（リポジトリのルートで実行）。

## 画面テスト

```bash
npm i -D playwright && npx playwright install chromium
node tests/e2e/ch.js    # 選択画面での強化確認・倍速変更
node tests/e2e/pt.js    # スマホ/PCの画面サイズでの収まり
```

## 素材について

画像は AI 生成画像から切り出して加工したものです。公開・再配布する場合は、各素材の利用条件を確認してください。
