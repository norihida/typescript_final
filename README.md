# 多機能デジタルタイマーアプリ（TypeScript 最終課題）

ブラウザ上で動作する、SF計器風デザインの「タイマー機能」および「アラーム機能」を備えた Web アプリケーションです。

---

## 📋 各種資料・成果物

| 資料名 | リンク / 場所 |
| :--- | :--- |
| **要求仕様書** | [要求仕様書](./vite-timer/要求仕様書_川畑諒太郎.md) |
| **画面仕様書** | [画面仕様書フォルダ](./vite-timer/アラーム+タイマーアプリ【最終課題】) / [Figma（https://www.figma.com/design/1pyFLb4BJtnOFGEgzUxku9/%E3%82%A2%E3%83%A9%E3%83%BC%E3%83%A0%EF%BC%8B%E3%82%BF%E3%82%A4%E3%83%9E%E3%83%BC%E3%82%A2%E3%83%97%E3%83%AA%E3%80%90%E6%9C%80%E7%B5%82%E8%AA%B2%E9%A1%8C%E3%80%91?node-id=0-1&t=L1vVi0tH4MuHg8de-0）](#) |
| **クラス図** | [クラス図](./vite-timer/クラス図.md) |
| **状態遷移図・状態遷移表** | [状態遷移図・状態遷移表](./vite-timer/状態遷移図_状態遷移表.md) |
| **シーケンス図** | [シーケンス図](./vite-timer/シーケンス図.md) |
| **システムテスト試験書** | （https://docs.google.com/spreadsheets/d/1GwY642eSKOprR3nI4H_ARsDQ7jk05VEd7gfOgo_V9Lk/edit?gid=1766367452#gid=1766367452） |
| **ソースコード** | [`vite-timer/src/`](./vite-timer/src/) |

---

## 🛠 使用技術・動作環境

* **言語**：TypeScript / HTML / CSS
* **ビルドツール**：Vite
* **動作確認ブラウザ**：Google Chrome 最新版 / Microsoft Edge 最新版

---

## 🚀 起動方法（ローカル環境）

```bash
# アプリのディレクトリへ移動
cd vite-timer

# 依存パッケージのインストール（初回のみ）
npm install

# 開発サーバーの起動
npm run dev

# ビルド（公開用ファイル生成）
npm run build
```

---

## 📂 主なディレクトリ構成

```text
typescript_final/
├── README.md                              # 本ファイル（リポジトリ全体の案内）
└── vite-timer/
    ├── index.html
    ├── package.json
    ├── 要求仕様書_川畑諒太郎.md
    ├── クラス図.md
    ├── 状態遷移図_状態遷移表.md
    ├── シーケンス図.md
    ├── アラーム+タイマーアプリ【最終課題】/  # 画面仕様書データ
    ├── public/                            # 音声ファイル等（alarm.mp3）
    └── src/                               # TypeScript ソースコード・CSS
        ├── main.ts
        ├── timerManager.ts
        ├── timerView.ts
        ├── alarmManager.ts
        ├── alarmView.ts
        ├── alarmStorage.ts
        ├── soundPlayer.ts
        ├── uiHelper.ts
        └── types.ts
```