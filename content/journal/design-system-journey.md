---
slug: design-system-journey
title: デザインシステムを作るということ
description: ENISHI-LABがなぜデザインシステムから始めたのか。その思想と実践を記録する。
date: 2026-07-01
category: Design
tags: [Design System, BES, WDS, MDS]
author: Koki Minoda
---

# デザインシステムを作るということ

プロダクト開発を始める前に、私たちはデザインシステムを作った。  
多くの人は不思議に思うかもしれない。なぜ、まず「設計書」から始めたのか。

---

## 借りものの一貫性の限界

最初は既存のUIライブラリを使うことを検討した。  
Material UI、Shadcn UI、Chakra UI。いずれも素晴らしいツールだ。

しかし気づいた。それらは「一般的な美しさ」を提供しているが、  
**ENISHI-LABの哲学**は提供していない。

私たちのプロダクトは、すべて「人間らしさ」というテーマで繋がっている。  
その一貫した哲学を、コードとデザインに焼き付けるためには、  
自分たちのシステムが必要だった。

---

## 何を定めたか

Brand Experience System（BES）から始まり、  
Web Design System（WDS）、Motion Design System（MDS）を経て、  
UI Component Library に至る階層を作った。

- **BES**: なぜこのブランドなのか
- **WDS**: どう見えるべきか
- **MDS**: なぜ動くのか、どう動くか
- **UCL**: 具体的なコンポーネントとして実装する

この4層が揃って初めて、複数のプロダクトが「同じ哲学」から生まれたと言える。

---

## Motion Designについて

特に力を入れたのが、Motion Design Systemだ。

アニメーションを「見た目の演出」として捉えるのではなく、  
**情報の意味を時間軸で伝える手段**として定義した。

Motion Intensity という概念を導入し、  
プロダクトの性格によって動きの強度を変えている。

- Family Quest: Expressive（子どもの冒険感）
- ENISHI-LAB: Standard（誠実・落ち着き）
- くらし帳: Minimal（静けさ・丁寧さ）

---

## 設計書は地図だ

設計書は完成形ではなく、地図だ。  
地図があれば、チームが同じ場所を目指せる。  
地図がなければ、各自がバラバラな方向に進んでしまう。

ENISHI-LABのデザインシステムは、これからも進化する。  
しかし、その進化は「思いつき」ではなく、  
**Evidence に基づく Amendment Process** を経て行われる。

これが、私たちが大切にしている設計哲学だ。
