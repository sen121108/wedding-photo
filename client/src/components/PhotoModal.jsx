function PhotoModal({ photo, onClose }) {
  if (!photo) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>
        <img src={photo.fullUrl} alt={photo.filename} className="modal-image" />
        <p className="modal-date">
          {new Date(photo.uploadedAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

export default PhotoModal;
