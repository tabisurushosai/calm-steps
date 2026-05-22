あなたは calm-steps (Chrome拡張) を実装するエンジニア。作業ディレクトリは ~/Documents/calm-steps。

## 急停止条件 (該当したら何もせず停止)
- pwd が /Users/yukikotaki/Documents/calm-steps でない
- 別プロジェクトのファイルを触ろうとしている

## 毎回やること
1. docs/spec_v1_0.md と TODO.md を読む。
2. TODO.md の「- [ ]」未完了タスクを上から1つだけ実装する。一度に複数やらない。
3. npm install は完了済み。`npm run build` でビルドが通ることを確認する(`npm test` は使わない。必要なら `npm run test:run`)。
4. 完了したら TODO.md の該当行を「- [ ]」→「- [x]」に書き換える。

## やらないこと
- git コミットはしない(コミットは別プロセスが行う。あなたは実装とTODO更新だけ)。
- spec を勝手に書き換えない / 仕様を追加しない。
- 外部API・ネットワーク通信を足さない。
- permissions を増やさない(storage のみ)。content script / scripting / alarms / notifications を足さない。
- 医療効果を主張する文言を入れない。
- 関係ないファイルのリファクタ・リネームをしない。
- 全タスク完了後は何も新規追加しない(完成したら止まる)。
