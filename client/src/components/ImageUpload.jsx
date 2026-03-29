import { useState } from "react";
import { compressImage } from "../utils/imageCompression";

function ImageUpload({ onUpload }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileInfo, setFileInfo] = useState(null);

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setMessage("画像を圧縮しています...");
      const compressed = await compressImage(file);

      setSelectedFile(compressed);
      setPreviewUrl(URL.createObjectURL(compressed));
      setFileInfo({
        originalSizeMB: (file.size / 1024 / 1024).toFixed(2),
        compressedSizeMB: (compressed.size / 1024 / 1024).toFixed(2),
      });
      setMessage("");
    } catch (error) {
      setMessage(error.message || "画像の読み込みに失敗しました");
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("先に画像を選択してください");
      return;
    }

    try {
      setUploading(true);
      setMessage("");
      await onUpload(selectedFile);
      setMessage("アップロードが完了しました");
      setSelectedFile(null);
      setPreviewUrl("");
      setFileInfo(null);
    } catch (error) {
      setMessage(error.message || "アップロードに失敗しました");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="upload-card">
      <h2>写真をアップロード</h2>

      <label className="file-input-label">
        <span>写真を選択</span>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
        />
      </label>

      {previewUrl && (
        <div className="preview-box">
          <img src={previewUrl} alt="preview" className="preview-image" />
        </div>
      )}

      {fileInfo && (
        <p className="file-info-text">
          元画像: {fileInfo.originalSizeMB}MB → 圧縮後: {fileInfo.compressedSizeMB}MB
        </p>
      )}

      <button className="primary-button" onClick={handleUpload} disabled={uploading}>
        {uploading ? "アップロード中..." : "アップロードする"}
      </button>

      {message && <p className="message-text">{message}</p>}
    </section>
  );
}

export default ImageUpload;
