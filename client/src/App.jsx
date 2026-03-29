import { useEffect, useMemo, useState } from "react";
import { fetchPhotos, uploadPhoto, deletePhoto } from "./api/photos";
import ImageUpload from "./components/ImageUpload";
import PhotoGrid from "./components/PhotoGrid";
import PhotoModal from "./components/PhotoModal";
import "./styles/app.css";

const ENABLE_DELETE = import.meta.env.VITE_ENABLE_DELETE === "true";

function App() {
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageMessage, setPageMessage] = useState("");

  const isAdminMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return ENABLE_DELETE && params.get("admin") === "1";
  }, []);

  const loadPhotos = async () => {
    try {
      setLoading(true);
      setPageMessage("");
      const data = await fetchPhotos();
      setPhotos(data);
    } catch (error) {
      setPageMessage(error.message || "画像一覧の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPhotos();
  }, []);

  const handleUpload = async (file) => {
    await uploadPhoto(file);
    await loadPhotos();
  };

  const handleDelete = async (filename) => {
    if (!isAdminMode) return;

    const ok = window.confirm("この写真を削除しますか？");
    if (!ok) return;

    try {
      await deletePhoto(filename);
      setPhotos((prev) => prev.filter((photo) => photo.filename !== filename));
    } catch (error) {
      alert(error.message || "削除に失敗しました");
    }
  };

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Wedding Photo Album</p>
        <h1>結婚式フォトシェア</h1>

        {isAdminMode && <p className="admin-badge">管理モード</p>}
      </header>

      <ImageUpload onUpload={handleUpload} />

      {pageMessage && <p className="error-text">{pageMessage}</p>}

      {loading ? (
        <p className="loading-text">読み込み中...</p>
      ) : (
        <PhotoGrid
          photos={photos}
          onPhotoClick={setSelectedPhoto}
          onDelete={handleDelete}
          isAdmin={isAdminMode}
        />
      )}

      <PhotoModal photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
    </main>
  );
}

export default App;
