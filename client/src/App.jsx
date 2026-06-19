import { useEffect, useState } from "react";
import { fetchPhotos, uploadPhoto, toggleLike, deletePhoto } from "./api/photos";
import { getStoredDisplayName, saveDisplayName } from "./utils/displayName";
import PhotoModal from "./components/PhotoModal";
import DisplayNameModal from "./components/DisplayNameModal";
import ParticipationGuide from "./pages/participation/ParticipationGuide";
import ContestGuide from "./pages/contest/ContestGuide";
import ListPage from "./pages/list/ListPage";
import "./styles/app.css";

const ENABLE_DELETE = import.meta.env.VITE_ENABLE_DELETE === "true";

function App() {
  const [photos, setPhotos] = useState([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(null);
  // Photos currently used inside the modal (could be top3 or listPhotos)
  const [modalPhotos, setModalPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageMessage, setPageMessage] = useState("");
  const [displayName, setDisplayName] = useState(getStoredDisplayName());
  const [pendingLikes, setPendingLikes] = useState(new Set());
  const [infoPage, setInfoPage] = useState("list");

  const params = new URLSearchParams(window.location.search);
  const isAdminMode = ENABLE_DELETE && params.get("admin") === "1";

  const loadPhotos = async (name = displayName) => {
    try {
      setLoading(true);
      setPageMessage("");
      const data = await fetchPhotos(name);
      setPhotos(data);
  // keep modalPhotos in sync when photos load if modal not open
  if (selectedPhotoIndex === null) setModalPhotos(data);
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
    // Prevent duplicate requests for the same photo
    if (pendingLikes.has(filename)) return;

    // Optimistic UI update
    setPhotos((prev) =>
      prev.map((p) =>
        p.filename === filename
          ? {
              ...p,
              likedByCurrentUser: !p.likedByCurrentUser,
              likeCount: (p.likeCount || 0) + (p.likedByCurrentUser ? -1 : 1),
            }
          : p
      )
    );

    setPendingLikes((prev) => {
      const next = new Set(prev);
      next.add(filename);
      return next;
    });

    try {
      const result = await toggleLike(filename, displayName);

      // Reconcile with server response (authoritative)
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
      // Rollback optimistic change on error
      setPhotos((prev) =>
        prev.map((p) =>
          p.filename === filename
            ? {
                ...p,
                likedByCurrentUser: !p.likedByCurrentUser,
                likeCount: Math.max(0, (p.likeCount || 0) + (p.likedByCurrentUser ? -1 : 1)),
              }
            : p
        )
      );

      alert(error.message || "いいねの更新に失敗しました");
    } finally {
      setPendingLikes((prev) => {
        const next = new Set(prev);
        next.delete(filename);
        return next;
      });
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
    // determine which photo set the user clicked from
    const top3 = photos
      .slice()
      .sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0))
      .slice(0, 3);

    const top3Filenames = new Set(top3.map((p) => p.filename));

    const listPhotos = photos.filter((p) => !top3Filenames.has(p.filename));

    let sourceArray = photos;
    if (infoPage === "list") sourceArray = listPhotos;
    else sourceArray = top3;

    const index = sourceArray.findIndex((item) => item.filename === photo.filename);
    if (index >= 0) {
      setModalPhotos(sourceArray);
      setSelectedPhotoIndex(index);
    }
  };

  const handleCloseModal = () => {
    setSelectedPhotoIndex(null);
  };

  const handlePrevPhoto = () => {
    if (selectedPhotoIndex === null || modalPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) =>
      prev === 0 ? modalPhotos.length - 1 : prev - 1
    );
  };

  const handleNextPhoto = () => {
    if (selectedPhotoIndex === null || modalPhotos.length === 0) return;
    setSelectedPhotoIndex((prev) =>
      prev === modalPhotos.length - 1 ? 0 : prev + 1
    );
  };

  const selectedPhoto =
    selectedPhotoIndex !== null ? modalPhotos[selectedPhotoIndex] : null;

  // annotate selectedPhoto with pending flag for modal
  const annotatedSelectedPhoto = selectedPhoto
    ? { ...selectedPhoto, _likePending: pendingLikes.has(selectedPhoto.filename) }
    : null;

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
            className={`info-switch-button ${infoPage === "list" ? "active" : ""}`}
            onClick={() => setInfoPage("list")}
          >
            写真一覧
          </button>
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
            景品基準
          </button>
        </div>

        <div className="info-switch-content">
          {infoPage === "guide" ? (
            <ParticipationGuide />
          ) : infoPage === "contest" ? (
            <ContestGuide />
          ) : (
            <ListPage
              photos={photos}
              onUpload={handleUpload}
              onPhotoClick={handlePhotoClick}
              onDelete={handleDelete}
              onLike={handleLike}
              pendingLikes={pendingLikes}
              isAdmin={isAdminMode}
            />
          )}
        </div>
      </section>

      {pageMessage && <p className="error-text">{pageMessage}</p>}

      <section id="album-section">
        {loading ? <p className="loading-text">読み込み中...</p> : null}
      </section>

      <PhotoModal
        photo={annotatedSelectedPhoto}
        currentIndex={selectedPhotoIndex}
        totalCount={modalPhotos.length}
        onClose={handleCloseModal}
        onPrev={handlePrevPhoto}
        onNext={handleNextPhoto}
        onLike={handleLike}
      />
    </main>
  );
}

export default App;
