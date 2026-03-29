const awards = [
  {
    title: "いいね賞",
    subtitle: "みんなの人気No.1",
    description: "もっとも多くのいいねを集めた、会場人気No.1の写真。",
  },
  {
    title: "新郎新婦家族の写真賞",
    subtitle: "あたたかさが伝わる1枚",
    description: "家族ならではの距離感や、あたたかい空気が感じられる写真。",
  },
  {
    title: "新婦の写真賞",
    subtitle: "新婦のベストショット",
    description: "新婦の笑顔や美しさがいちばん輝いている写真。",
  },
  {
    title: "新郎の写真賞",
    subtitle: "新郎のベストショット",
    description: "新郎らしさや魅力がしっかり伝わる印象的な写真。",
  },
  {
    title: "新郎友人の写真賞",
    subtitle: "新郎友人だから撮れる1枚",
    description: "新郎友人の自然な表情や、らしさが出ている写真。",
  },
  {
    title: "新婦友人の写真賞",
    subtitle: "新婦友人だから撮れる1枚",
    description: "新婦友人のやわらかい雰囲気や、特別感のある写真。",
  },
  {
    title: "思い出の写真賞",
    subtitle: "懐かしの瞬間",
    description: "今まで撮影された写真の中で、特に思い出深い1枚。過去の写真も対象。",
  },
  {
    title: "ベストテーブル写真賞",
    subtitle: "卓の楽しさNo.1",
    description: "テーブルの一体感、楽しさ、盛り上がりが伝わる写真。",
  },
];

function ContestGuide() {
  return (
    <section className="contest-page-card">
      <div className="contest-header">
        <p className="section-kicker">Photo Contest</p>
        <h2>審査基準</h2>
        <p className="contest-lead">
          いろいろな視点の写真にチャンスがあります。
          <br />
          「映える1枚」も「笑える1枚」も大歓迎です。
        </p>
      </div>

      <div className="award-grid">
        {awards.map((award) => (
          <article key={award.title} className="award-item">
            <h3>{award.title}</h3>
            <p className="award-subtitle">{award.subtitle}</p>
            <p className="award-description">{award.description}</p>
          </article>
        ))}
      </div>

      <p className="contest-footer">
        正面からの写真だけでなく、ふとした表情、友人同士の一瞬、
        テーブルの盛り上がりなども大歓迎です。<br />
        ぜひ自由にたくさん撮ってみてください。
      </p>
    </section>
  );
}

export default ContestGuide;
