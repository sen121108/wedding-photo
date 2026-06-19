function ParticipationGuide() {
  return (
    <section className="guide-page-card">
      <p className="section-kicker">How to Join</p>
      <h2>余興への参加方法</h2>
      <p className="guide-page-lead">
        この余興への参加はとても簡単です。以下の手順で進めてください。
      </p>

      <div className="guide-page-steps">
        <article className="guide-step-card">
          <span className="guide-step-number">1</span>
          <div>
            <h3>写真を撮る</h3>
            <p>
              会場の雰囲気や笑顔の瞬間など、思い出に残したい写真を撮ってください。
            </p>
          </div>
        </article>

        <article className="guide-step-card">
          <span className="guide-step-number">2</span>
          <div>
            <h3>このページからアップ</h3>
            <p>
              アップロードは画面上の「写真をシェアする」から行えます。スマホからも簡単です。
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}

export default ParticipationGuide;
