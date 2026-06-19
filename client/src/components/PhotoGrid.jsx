function PhotoGrid({
  photos,
  onPhotoClick,
  onDelete,
  onLike,
  isAdmin,
  pendingLikes = new Set(),
}) {
  if (!photos.length) {
    return <p className="empty-text">まだ写真がありません</p>;
  }

  const [featuredPhoto, ...restPhotos] = photos;

  return (
    <section className="album-section">
      <div className="section-header">
        <div>
          <p className="section-kicker">Wedding Album</p>
          <h2>みんなのアルバム</h2>
        </div>
        <p>{photos.length}枚</p>
      </div>

      {featuredPhoto && (
        <article className="featured-card">
          <button
            type="button"
            className="featured-button"
            onClick={() => onPhotoClick(featuredPhoto)}
          >
            <img
              src={featuredPhoto.fullUrl}
              alt={featuredPhoto.filename}
              className="featured-image"
              loading="eager"
            />
          </button>

          <div className="featured-meta featured-meta-stack">
            <div className="featured-meta-text">
              <p className="featured-label">Latest Photo</p>
              <p className="featured-date">
                {new Date(featuredPhoto.uploadedAt).toLocaleString()}
              </p>
              <p className="photo-author">by {featuredPhoto.uploadedBy}</p>
            </div>

            <div className="photo-actions">
              <button
                type="button"
                className={`like-button ${featuredPhoto.likedByCurrentUser ? "liked" : ""}`}
                onClick={() => onLike(featuredPhoto.filename)}
                disabled={pendingLikes.has(featuredPhoto.filename)}
              >
                ♥ {featuredPhoto.likeCount}
              </button>

              {isAdmin && (
                <button
                  className="delete-button"
                  onClick={() => onDelete(featuredPhoto.filename)}
                >
                  削除
                </button>
              )}
            </div>
          </div>
        </article>
      )}

      {restPhotos.length > 0 && (
        <div className="photo-grid">
          {restPhotos.map((photo) => (
            <article key={photo.filename} className="photo-card">
              <button
                type="button"
                className="photo-button"
                onClick={() => onPhotoClick(photo)}
              >
                <img
                  src={photo.fullUrl}
                  alt={photo.filename}
                  className="photo-image"
                  loading="lazy"
                />
              </button>

              <div className="photo-meta-card">
                <div className="photo-meta-main">
                  <span className="photo-date">
                    {new Date(photo.uploadedAt).toLocaleString()}
                  </span>
                  <span className="photo-author">by {photo.uploadedBy}</span>
                </div>

                <div className="photo-actions">
                  <button
                    type="button"
                    className={`like-button ${photo.likedByCurrentUser ? "liked" : ""}`}
                    onClick={() => onLike(photo.filename)}
                    disabled={pendingLikes.has(photo.filename)}
                  >
                    ♥ {photo.likeCount}
                  </button>

                  {isAdmin && (
                    <button
                      className="delete-button"
                      onClick={() => onDelete(photo.filename)}
                    >
                      削除
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default PhotoGrid;
