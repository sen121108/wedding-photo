function ParticipationGuide() {
  return (
    <section className="guide-page-card">
      <p className="section-kicker">How to Join</p>
      <h2>余興への参加方法</h2>
      <p className="guide-page-lead">
        今日の思い出を、みんなで一緒にアルバムに残しましょう。
        <br />
        写真を撮ってアップするだけで参加できます。
      </p>

      <div className="guide-page-steps">
        <article className="guide-step-card">
          <span className="guide-step-number">1</span>
          <div>
            <h3>写真を撮る</h3>
            <p>
              新郎新婦はもちろん、テーブルの様子や笑顔の瞬間など、
              「今しか撮れない1枚」をぜひ残してください。
            </p>
          </div>
        </article>

        <article className="guide-step-card">
          <span className="guide-step-number">2</span>
          <div>
            <h3>このページからアップ</h3>
            <p>
              その場で撮った写真も、スマホに入っている写真もアップできます。
              気軽にどんどん投稿してください。
            </p>
          </div>
        </article>

        <article className="guide-step-card">
          <span className="guide-step-number">3</span>
          <div>
            <h3>お気に入りにいいね</h3>
            <p>
              「いい写真！」「この瞬間好き！」と思ったら、ぜひいいねを押してください。
              ランキングにも反映されます。
            </p>
          </div>
        </article>

        <article className="guide-step-card">
          <span className="guide-step-number">4</span>
          <div>
            <h3>いろいろな賞を狙う</h3>
            <p>
              人気写真だけでなく、家族写真や面白い瞬間など、
              いろいろなテーマで受賞チャンスがあります。
            </p>
          </div>
        </article>
      </div>

      <p className="guide-page-footer">
        たくさん撮るほどチャンスも思い出も増えます。<br />
        ぜひ楽しみながら、最高の1枚を残してください。<br />
        ※「みんなのアルバム」からの写真保存は禁止です。後日新郎新婦から共有されます。
      </p>
    </section>
  );
}

export default ParticipationGuide;
