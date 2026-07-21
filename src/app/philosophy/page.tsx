import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Philosophy",
  description:
    "ENISHI-LABの思想。なぜテクノロジーで人間らしさを守るのか。縁・記憶・暮らしへの思いを綴ります。",
};

export default function PhilosophyPage() {
  return (
    <div className="container container--narrow">
      <div className="page-header">
        <p className="page-header__eyebrow">Philosophy</p>
        <h1 className="page-header__title">思想</h1>
        <p className="page-header__description">
          なぜ、私たちはこのプロダクトを作るのか。何を守ろうとしているのか。
        </p>
      </div>

      <div
        className="prose"
        style={{ paddingBottom: "var(--space-24)", maxWidth: "100%" }}
      >
        <h2>テクノロジーは何のためにあるか</h2>

        <p>
          テクノロジーは、人間の能力を拡張するためにある。移動を速くし、計算を楽にし、記録を残す。
          この「拡張」は、本来、人間の時間を生み出すはずだった。
        </p>

        <p>
          しかし、現代のテクノロジーはしばしば逆説的な状況を生み出す。
          SNSは人との繋がりを増やしたが、深い対話の時間は減った。
          スマートフォンは便利になったが、子どもとの会話が減った。
          情報は増えたが、大切なことを覚えていられなくなった。
        </p>

        <p>
          私たちは問いたい。<strong>テクノロジーは、人間らしさを守っているか。</strong>
        </p>

        <hr />

        <h2>縁という概念について</h2>

        <p>
          ENISHI-LABという名前に込めた思いは、「縁」という概念にある。
        </p>

        <p>
          縁は、英語では &quot;connection&quot; とも &quot;fate&quot; とも訳されるが、どちらも完全ではない。
          縁は、偶然の出会いと、意志による育成の間に存在する。
          出会いは偶然かもしれない。しかし、その縁を大切にするかどうかは、選択の問題だ。
        </p>

        <p>
          家族との縁。友人との縁。場所との縁。記憶との縁。
          私たちが作るプロダクトは、すべてこの「縁」を大切にするためのツールだ。
        </p>

        <hr />

        <h2>記憶の儚さと記録の力</h2>

        <p>
          子どもの頃の記憶は、親が思うより早く薄れていく。
          「あの時こんなことがあった」という話を、子どもは全く覚えていないことがある。
          それは当然のことだ。脳は、重要だと判断した記憶を優先的に残す。
        </p>

        <p>
          だからこそ、記録が力を持つ。
          写真は瞬間を残すが、文字は文脈を残す。
          数字は事実を残すが、物語は意味を残す。
        </p>

        <p>
          Family Questは、家族の冒険の記録だ。
          ご縁ノートは、人との縁の記録だ。
          くらし帳は、暮らしの記録だ。
          これらは単なるデータ管理ツールではない。<strong>記憶の容器</strong>だ。
        </p>

        <hr />

        <h2>暮らしの質とは何か</h2>

        <p>
          「暮らしの質」という言葉を聞くと、生活の豊かさや便利さを思い浮かべる人が多いかもしれない。
          しかし私たちが思う暮らしの質は、少し違う。
        </p>

        <p>
          暮らしの質とは、自分らしく生きているかどうかだ。
          大切な人と、大切な時間を、大切に過ごせているかどうかだ。
          お金があっても、時間がなければ、暮らしは豊かではない。
          便利でも、心が乾いていれば、豊かではない。
        </p>

        <p>
          私たちのプロダクトは、暮らしの質を「数値化」するのではなく、
          暮らしを丁寧に生きるための「鏡」になろうとしている。
        </p>

        <hr />

        <h2>誠実に作るということ</h2>

        <p>
          私たちは小さなチームだ。資本も時間も限られている。
          だからこそ、何を作るかを慎重に選び、どう作るかを丁寧に設計する。
        </p>

        <p>
          ENISHI-LABには、Company Constitution がある。
          Brand Experience System がある。Design System がある。Motion Design がある。
          これらは、一貫した体験を作るための設計図だ。
        </p>

        <p>
          「設計書を作ってから実装する」という順序は、時に迂遠に見えるかもしれない。
          しかし私たちは信じている。<strong>誠実な設計が、誠実なプロダクトを生む</strong>と。
        </p>

        <p>
          失敗も記録する。学びも公開する。
          それが、長期的な信頼を作る唯一の方法だと思っている。
        </p>

        <hr />

        <h2>これからのこと</h2>

        <p>
          ENISHI-LABはまだ始まったばかりだ。
          プロダクトも、チームも、これから大きくなる（かもしれない）。
        </p>

        <p>
          しかし、どれだけ大きくなっても、この思想の根本は変えない。
        </p>

        <p>
          テクノロジーで、人間らしさを守る。
          縁を大切にする。記憶を守る。暮らしを豊かにする。
        </p>

        <p>
          これが、ENISHI-LABの存在理由だ。
        </p>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--color-border-subtle)",
          paddingTop: "var(--space-8)",
          paddingBottom: "var(--space-24)",
          display: "flex",
          gap: "var(--space-4)",
          flexWrap: "wrap",
        }}
      >
        <Link href="/journal" className="btn btn--secondary">
          Journalを読む
        </Link>
        <Link href="/products" className="btn btn--ghost">
          プロダクトを見る
        </Link>
      </div>
    </div>
  );
}
