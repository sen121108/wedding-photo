function PhotoGrid({ photos, onPhotoClick, onDelete, isAdmin }) {
  if (!photos.length) {
    return <p className="empty-text">まだ写真がありません</p>;
  }

  return (
    <section>
      <div className="section-header">
        <h2>みんなのアルバム</h2>
        <p>{photos.length}枚</p>
      </div>

      <div className="photo-grid">
        {photos.map((photo) => (
          <article key={photo.filename} className="photo-card">
            <button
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

            <div className="photo-meta">
              <span>{new Date(photo.uploadedAt).toLocaleString()}</span>

              {isAdmin && (
                <button
                  className="delete-button"
                  onClick={() => onDelete(photo.filename)}
                >
                  削除
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default PhotoGrid;
