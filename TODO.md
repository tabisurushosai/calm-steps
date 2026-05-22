# calm-steps TODO

- [ ] T001: src/popup.ts に popup UI骨格(深呼吸エリア + 落ち着く方法カードエリア)を構築
- [ ] T002: 深呼吸ガイド(吸う/止める/吐くを円アニメ+残り秒で誘導、サイクル数選択)をCSSアニメで実装
- [ ] T003: 落ち着く方法カードのCRUD(絵文字/ひとこと)を chrome.storage.local に保存・読込+並べ替え
- [ ] T004: 落ち着く方法のプリセット(水を飲む/ぎゅっとする/数をかぞえる等)を内蔵し初回から使える状態に
- [ ] T005: できた記録(深呼吸・カード実行の回数カウント)を storage.local に保存
- [ ] T006: 保護者/子供モード切替を簡易PIN(storage.local)で実装。保護者モードでカード編集
- [ ] T007: 起動時に storage.local から全状態を復元
- [ ] T008: _locales ja/en を chrome.i18n で全UIに適用
- [ ] T009: Premiumゲート(7日トライアル trial_start_ts + Stripe Checkout URL生成)。無料は呼吸1パターン+カード、Premiumで呼吸パターン追加+記録履歴。権限は増やさない
- [ ] T010: npm run build を通し ts/lint を解消
- [ ] T011: release/calm-steps.zip 生成(manifest+icons+_locales+dist、node_modules除外)
- [ ] T012: legal/PRIVACY.md と TERMS.md 作成(外部通信なし・データ収集なし・医療効果を主張しないを明記)
