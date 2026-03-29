function LikeRanking({ photos, onPhotoClick }) {
  const ranked = [...photos]
    .sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
    .slice(0, 3);

  if (!ranked.length) {
    return null;
  }

  return (
    <section className="ranking-card">
      <div className="section-header ranking-header">
        <div>
          <p className="section-kicker">Like Ranking</p>
          <h2>いいね TOP 3</h2>
        </div>
      </div>

      <div className="ranking-list">
        {ranked.map((photo, index) => (
          <article key={photo.filename} className="ranking-item">
            <button
              type="button"
              className="ranking-thumb-button"
              onClick={() => onPhotoClick(photo)}
            >
              <img
                src={photo.fullUrl}
                alt={photo.filename}
                className="ranking-thumb"
              />
            </button>

            <div className="ranking-meta">
              <p className="ranking-place">#{index + 1}</p>
              <p className="ranking-author">by {photo.uploadedBy}</p>
              <p className="ranking-likes">♥ {photo.likeCount}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default LikeRanking;
