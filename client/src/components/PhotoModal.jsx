function PhotoModal({
  photo,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onLike,
}) {
  if (!photo) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content slideshow-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <button
          type="button"
          className="modal-nav modal-nav-left"
          onClick={onPrev}
          aria-label="前の写真"
        >
          ‹
        </button>

        <img src={photo.fullUrl} alt={photo.filename} className="modal-image" />

        <button
          type="button"
          className="modal-nav modal-nav-right"
          onClick={onNext}
          aria-label="次の写真"
        >
          ›
        </button>

        <div className="modal-footer modal-footer-rich">
          <div className="modal-info">
            <p className="modal-author">by {photo.uploadedBy}</p>
            <p className="modal-date">
              {new Date(photo.uploadedAt).toLocaleString()}
            </p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className={`like-button modal-like-button ${photo.likedByCurrentUser ? "liked" : ""}`}
              onClick={() => onLike(photo.filename)}
              disabled={photo._likePending}
            >
              ♥ {photo.likeCount}
            </button>
            <p className="modal-count">
              {currentIndex !== null ? currentIndex + 1 : 1} / {totalCount}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PhotoModal;
