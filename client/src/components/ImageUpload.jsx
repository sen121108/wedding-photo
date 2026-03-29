import { useRef, useState } from "react";
import { compressImage } from "../utils/imageCompression";

function ImageUpload({ onUpload }) {
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileInfo, setFileInfo] = useState([]);

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleGalleryClick = () => {
    galleryInputRef.current?.click();
  };

  const clearSelection = () => {
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    setFileInfo([]);
    setMessage("");
  };

  const appendFiles = async (files) => {
    try {
      setMessage("画像を圧縮しています...");

      const compressedFiles = [];
      const infoList = [];
      const previewList = [];

      for (const file of files) {
        const compressed = await compressImage(file);
        compressedFiles.push(compressed);
        previewList.push(URL.createObjectURL(compressed));
        infoList.push({
          name: file.name,
          originalSizeMB: (file.size / 1024 / 1024).toFixed(2),
          compressedSizeMB: (compressed.size / 1024 / 1024).toFixed(2),
        });
      }

      setSelectedFiles((prev) => [...prev, ...compressedFiles]);
      setPreviewUrls((prev) => [...prev, ...previewList]);
      setFileInfo((prev) => [...prev, ...infoList]);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "画像の読み込みに失敗しました");
    }
  };

  const handleCameraChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    await appendFiles(files.slice(0, 1));
    e.target.value = "";
  };

  const handleGalleryChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    await appendFiles(files);
    e.target.value = "";
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) {
      setMessage("先に画像を選択してください");
      return;
    }

    try {
      setUploading(true);
      setMessage("");

      await onUpload(selectedFiles);

      const uploadedCount = selectedFiles.length;
      clearSelection();
      setMessage(`${uploadedCount}枚のアップロードが完了しました`);
    } catch (error) {
      setMessage(error.message || "アップロードに失敗しました");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="upload-card">
      <h2>写真をシェアする</h2>
      <p className="upload-lead">
        その場で撮った写真も、カメラロールの写真もアップできます。
      </p>

      <div className="upload-actions">
        <button
          type="button"
          className="primary-button large-button"
          onClick={handleCameraClick}
        >
          今すぐ撮影する
        </button>

        <button
          type="button"
          className="secondary-button large-button"
          onClick={handleGalleryClick}
        >
          写真を選ぶ
        </button>
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraChange}
        style={{ display: "none" }}
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleGalleryChange}
        style={{ display: "none" }}
      />

      {previewUrls.length > 0 && (
        <>
          <div className="preview-grid">
            {previewUrls.map((url, index) => (
              <div key={`${url}-${index}`} className="preview-item">
                <img src={url} alt={`preview-${index}`} className="preview-image" />
                {fileInfo[index] && (
                  <p className="file-info-text">
                    {fileInfo[index].originalSizeMB}MB → {fileInfo[index].compressedSizeMB}MB
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="selection-summary">
            <span>{selectedFiles.length}枚選択中</span>
            <button
              type="button"
              className="text-button"
              onClick={clearSelection}
              disabled={uploading}
            >
              選択をクリア
            </button>
          </div>
        </>
      )}

      <button
        type="button"
        className="primary-button upload-submit"
        onClick={handleUpload}
        disabled={uploading}
      >
        {uploading
          ? "アップロード中..."
          : `${selectedFiles.length || 0}枚をアップロード`}
      </button>

      {message && <p className="message-text">{message}</p>}
    </section>
  );
}

export default ImageUpload;
