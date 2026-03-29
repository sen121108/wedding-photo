import { useEffect, useState } from "react";
import { fetchPhotos, uploadPhoto, toggleLike, deletePhoto } from "./api/photos";
import { getStoredDisplayName, saveDisplayName } from "./utils/displayName";
import ImageUpload from "./components/ImageUpload";
import PhotoGrid from "./components/PhotoGrid";
import PhotoModal from "./components/PhotoModal";
import DisplayNameModal from "./components/DisplayNameModal";
import ParticipationGuide from "./components/ParticipationGuide";
import ContestGuide from "./components/ContestGuide";
import LikeRanking from "./components/LikeRanking";
import "./styles/app.css";

const ENABLE_DELETE = import.meta.env.VITE_ENABLE_DELETE === "true";

function App() {
  const [photos, setPhotos] = useState([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageMessage, setPageMessage] = useState("");
  const [displayName, setDisplayName] = useState(getStoredDisplayName());
  const [infoPage, setInfoPage] = useState("guide");

  const params = new URLSearchParams(window.location.search);
  const isAdminMode = ENABLE_DELETE && params.get("admin") === "1";

  const loadPhotos = async (name = displayName) => {
    try {
      setLoading(true);
      setPageMessage("");
      const data = await fetchPhotos(name);
      setPhotos(data);
    } catch (error) {
      setPageMessage(error.message || "画像一覧の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!displayName) return;
    loadPhotos(displayName);
  }, [displayName]);

  const handleRegisterDisplayName = (name) => {
    saveDisplayName(name);
    setDisplayName(name);
  };

  const handleUpload = async (files) => {
    for (const file of files) {
      await uploadPhoto(file, displayName);
    }

    await loadPhotos(displayName);

    window.setTimeout(() => {
      const albumSection = document.getElementById("album-section");
      albumSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleLike = async (filename) => {
    try {
      const result = await toggleLike(filename, displayName);

      setPhotos((prev) =>
        prev.map((photo) =>
          photo.filename === filename
            ? {
                ...photo,
                likeCount: result.likeCount,
                likedByCurrentUser: result.likedByCurrentUser,
              }
            : photo
        )
      );
    } catch (error) {
      alert(error.message || "いいねの更新に失敗しました");
    }
  };

  const handleDelete = async (filename) => {
    if (!isAdminMode) return;

    const ok = window.confirm("この写真を削除しますか？");
    if (!ok) return;

    try {
      await deletePhoto(filename);

      setPhotos((prev) => {
        const next = prev.filter((photo) => photo.filename !== filename);

        if (selectedPhotoIndex !== null) {
          const deletedIndex = prev.findIndex((photo) => photo.filename === filename);

          if (deletedIndex === selectedPhotoIndex) {
            setSelectedPhotoIndex(null);
          } else if (deletedIndex >= 0 && deletedIndex < selectedPhotoIndex) {
            setSelectedPhotoIndex((current) => (current !== null ? current - 1 : null));
          }
        }

        return next;
      });
    } catch (error) {
      alert(error.message || "削除に失敗しました");
    }
  };

  const handlePhotoClick = (photo) => {
    const index = photos.findIndex((item) => item.filename === photo.filename);
    if (index >= 0) {
      setSelectedPhotoIndex(index);
    }
  };

  const handleCloseModal = () => {
    setSelectedPhotoIndex(null);
  };

  const handlePrevPhoto = () => {
    if (selectedPhotoIndex === null || photos.length === 0) return;
    setSelectedPhotoIndex((prev) =>
      prev === 0 ? photos.length - 1 : prev - 1
    );
  };

  const handleNextPhoto = () => {
    if (selectedPhotoIndex === null || photos.length === 0) return;
    setSelectedPhotoIndex((prev) =>
      prev === photos.length - 1 ? 0 : prev + 1
    );
  };

  const selectedPhoto =
    selectedPhotoIndex !== null ? photos[selectedPhotoIndex] : null;

  if (!displayName) {
    return <DisplayNameModal onSubmit={handleRegisterDisplayName} />;
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Wedding Entertainment</p>
        <h1>Our Photo Album</h1>
        <p className="hero-text">
          大切な一日を、みんなの写真でひとつのアルバムに。
        </p>
        <p className="welcome-text">ようこそ、{displayName} さん</p>
        {isAdminMode && <p className="admin-badge">管理モード</p>}
      </header>

      <section className="info-switch-card">
        <div className="info-switch-buttons">
          <button
            type="button"
            className={`info-switch-button ${infoPage === "guide" ? "active" : ""}`}
            onClick={() => setInfoPage("guide")}
          >
            利用方法
          </button>
          <button
            type="button"
            className={`info-switch-button ${infoPage === "contest" ? "active" : ""}`}
            onClick={() => setInfoPage("contest")}
          >
            審査基準
          </button>
        </div>

        <div className="info-switch-content">
          {infoPage === "guide" ? <ParticipationGuide /> : <ContestGuide />}
        </div>
      </section>

      {photos.length > 0 && (
        <LikeRanking photos={photos} onPhotoClick={handlePhotoClick} />
      )}

      <ImageUpload onUpload={handleUpload} />

      {pageMessage && <p className="error-text">{pageMessage}</p>}

      <section id="album-section">
        {loading ? (
          <p className="loading-text">読み込み中...</p>
        ) : (
          <PhotoGrid
            photos={photos}
            onPhotoClick={handlePhotoClick}
            onDelete={handleDelete}
            onLike={handleLike}
            isAdmin={isAdminMode}
          />
        )}
      </section>

      <PhotoModal
        photo={selectedPhoto}
        currentIndex={selectedPhotoIndex}
        totalCount={photos.length}
        onClose={handleCloseModal}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        onLike={handleLike}
      />
    </main>
  );
}

export default App;
