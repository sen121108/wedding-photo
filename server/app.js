const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = path.join(__dirname, "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOAD_DIR));

function generateFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase() || ".jpg";
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 10);
  return `${timestamp}_${random}${ext}`;
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (_req, file, cb) {
    cb(null, generateFilename(file.originalname));
  }
});

function fileFilter(_req, file, cb) {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("画像ファイルのみアップロードできます"));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

function buildPhotoObject(filename) {
  const filePath = path.join(UPLOAD_DIR, filename);
  const stat = fs.statSync(filePath);

  return {
    filename,
    url: `/uploads/${filename}`,
    uploadedAt: stat.mtime.toISOString(),
    size: stat.size
  };
}

app.get("/", (_req, res) => {
  res.send("Wedding photo server is running.");
});

app.get("/photos", (_req, res) => {
  try {
    const files = fs
      .readdirSync(UPLOAD_DIR)
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        return [".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic"].includes(ext);
      })
      .map((filename) => buildPhotoObject(filename))
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    return res.json({
      success: true,
      photos: files
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "PHOTO_LIST_FAILED",
        message: "画像一覧の取得に失敗しました"
      }
    });
  }
});

app.post("/upload", upload.single("photo"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: "FILE_REQUIRED",
          message: "画像ファイルを選択してください"
        }
      });
    }

    const photo = buildPhotoObject(req.file.filename);

    return res.status(201).json({
      success: true,
      photo
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "UPLOAD_FAILED",
        message: "画像のアップロードに失敗しました"
      }
    });
  }
});

app.delete("/photos/:filename", (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: {
          code: "PHOTO_NOT_FOUND",
          message: "対象の画像が見つかりません"
        }
      });
    }

    fs.unlinkSync(filePath);

    return res.json({
      success: true
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "DELETE_FAILED",
        message: "画像の削除に失敗しました"
      }
    });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: "画像サイズは5MB以下にしてください"
        }
      });
    }
  }

  return res.status(400).json({
    success: false,
    error: {
      code: "BAD_REQUEST",
      message: err.message || "不正なリクエストです"
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
