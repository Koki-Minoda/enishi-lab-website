---
slug: family-quest-rls-design
title: Family Quest のセキュリティ設計 — RLS という選択
description: Family Questで採用したRow Level Securityの設計思想と実装の記録。
date: 2026-06-25
category: Engineering
tags: [Family Quest, Security, RLS, Supabase]
author: Koki Minoda
---

# Family Quest のセキュリティ設計 — RLS という選択

Family Quest は家族の記録を扱うアプリだ。  
家族の情報は、他の誰にも見られてはならない。

このシンプルな要件を実現するために、私たちは **Row Level Security（RLS）** を採用した。

---

## なぜ RLS か

アプリレベルで「このデータはこのユーザーのみ」と制御する方法もある。  
しかし、その方法には根本的な問題がある。

**バグが起きたとき、別の家族のデータが見えてしまうリスクがある。**

RLS はデータベース層でアクセス制御を行う。  
アプリのコードにバグがあっても、RLS ポリシーが守ってくれる。  
これは、家族の大切な記録を守るための「最後の砦」だ。

---

## 設計の原則

Family Quest の RLS 設計には、3つの原則がある。

**1. Deny by Default**  
すべてのテーブルで、デフォルトはアクセス拒否。  
明示的に許可されたもの以外は見えない。

**2. Family-scoped Access**  
データのアクセスは「家族単位」で制御する。  
家族メンバーは同じデータを見られるが、別の家族のデータは見えない。

**3. Role-based Operations**  
親（Parent）は子どもの記録を管理できる。  
子ども（Child）は自分のクエストを参照できる。  
この役割に基づいた権限設計が、家族のダイナミクスを反映する。

---

## Phase A の完了

2026年6月に、SELECT 系の RLS（読み取り権限）を実装した。  
7つのコアテーブルに適用し、家族単位のアクセス制御を確立した。

次のフェーズ（Phase B）では、INSERT / UPDATE / DELETE の権限制御を実装する。  
これにより、家族の記録が意図せず変更・削除されるリスクも排除できる。

---

## 実装の学び

RLS を実装する中で、いくつかの重要な学びがあった。

**あいまいな列参照に注意する。**  
複数のテーブルを JOIN するとき、列名が重複するとエラーが起きる。  
RLS ポリシーも同様で、明示的なテーブル名の指定が必要だ。

**RPC（Remote Procedure Call）を活用する。**  
複雑な処理を RLS と組み合わせるとき、RPC を使うと権限制御とビジネスロジックを分離できる。  
Family Quest では、経験値計算や活動記録追加を RPC として実装している。

---

セキュリティは「後から足す」ものではない。  
設計の最初から組み込むことで、本当に安全なシステムが作れる。

これが Family Quest の、そして ENISHI-LAB の開発哲学だ。
