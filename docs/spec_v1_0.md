# calm-steps (おちつくれんしゅう) 仕様書 v1_0

## ゴール
深呼吸ガイドと「落ち着く方法」カードで、気持ちが高ぶった時に子供が自分を落ち着けるためのChrome拡張。
発達特性児・幼児・小学生とその保護者向け。感情の自己調整(セルフレギュレーション)を支援。

## 絶対制約
- 外部API・ネットワーク通信は一切しない。完全オフライン。
- 個人情報を収集しない。データは chrome.storage.local のみ。
- 権限は storage のみ。content script / host_permissions / scripting / alarms / notifications は使わない。
- Manifest V3 / TypeScript / Vite。UIはpopup内で完結。
- 医療・診断・治療をうたわない。あくまで練習・遊びの範囲。

## 機能
1. 深呼吸ガイド: 「吸う(4)→止める(2)→吐く(6)」等を、拡大縮小する円のアニメと残り秒数で誘導。サイクル数を選んで実行(例3回/5回)。CSSアニメで実装、外部素材不要。
2. 落ち着く方法カード: 「水を飲む」「ぎゅっとする」「数をかぞえる」「すきな場所を思い出す」等のプリセット + 保護者が追加/編集/削除(絵文字+ひとこと)。子供が1枚選んで実行。
3. できた記録: 深呼吸やカードを「やった」ら記録(回数カウント)。storage.local 保存。
4. 保護者/子供モード切替を簡易PIN(storage.localに保存)で保護。保護者モードでカード編集。
5. 起動時に storage.local から全状態(カード一覧/PIN/記録)を復元。
6. 無料は基本動作(呼吸1パターン+カード編集)。Premium($3 買い切り, Stripe Checkout, 7日トライアル)で呼吸パターン追加・落ち着き記録の履歴表示を解放。Premiumでも権限は増やさない(storageのみ)。

## 触ってはいけない
- permissions を増やさない(storage のみ)。alarms / notifications / content script / scripting / 外部通信を足さない。
- 医療効果を主張する文言を入れない。

## 完了条件
- npm run build 成功 / dist 生成。_locales ja/en 完備。icons 16/48/128。
- popupで深呼吸ガイド・カードCRUD・できた記録・プリセット・モード切替が動く。
- release/calm-steps.zip 生成。
