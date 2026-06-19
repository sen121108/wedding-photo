const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = path.join(__dirname, "uploads");
const DATA_DIR = path.join(__dirname, "data");
const PHOTOS_JSON_PATH = path.join(DATA_DIR, "photos.json");

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(PHOTOS_JSON_PATH)) {
  fs.writeFileSync(PHOTOS_JSON_PATH, "[]", "utf-8");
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
  },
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
    fileSize: 5 * 1024 * 1024,
  },
});

function readPhotosJson() {
  try {
    const raw = fs.readFileSync(PHOTOS_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_error) {
    return [];
  }
}

function writePhotosJson(data) {
  fs.writeFileSync(PHOTOS_JSON_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function getCurrentUserFromQuery(req) {
  const displayName = String(req.query.displayName || "").trim();
  return displayName;
}

function toPhotoResponse(photo, currentUser) {
  const likes = Array.isArray(photo.likes) ? photo.likes : [];
  return {
    filename: photo.filename,
    url: photo.url,
    uploadedAt: photo.uploadedAt,
    size: photo.size,
    uploadedBy: photo.uploadedBy || "Unknown",
    likeCount: likes.length,
    likedByCurrentUser: currentUser ? likes.includes(currentUser) : false,
  };
}

app.get("/", (_req, res) => {
  res.send("Wedding photo server is running.");
});

app.get("/photos", (req, res) => {
  try {
    const currentUser = getCurrentUserFromQuery(req);
    const photos = readPhotosJson()
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
      .map((photo) => toPhotoResponse(photo, currentUser));

    return res.json({
      success: true,
      photos,
    });
  } catch (_error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "PHOTO_LIST_FAILED",
        message: "画像一覧の取得に失敗しました",
      },
    });
  }
});

app.post("/upload", upload.single("photo"), (req, res) => {
  try {
    const displayName = String(req.body.displayName || "").trim();

    if (!displayName) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        error: {
          code: "DISPLAY_NAME_REQUIRED",
          message: "表示名を入力してください",
        },
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: "FILE_REQUIRED",
          message: "画像ファイルを選択してください",
        },
      });
    }

    const stat = fs.statSync(req.file.path);
    const photo = {
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      uploadedAt: stat.mtime.toISOString(),
      size: stat.size,
      uploadedBy: displayName,
      likes: [],
    };

    const photos = readPhotosJson();
    photos.push(photo);
    writePhotosJson(photos);

    return res.status(201).json({
      success: true,
      photo: toPhotoResponse(photo, displayName),
    });
  } catch (_error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "UPLOAD_FAILED",
        message: "画像のアップロードに失敗しました",
      },
    });
  }
});

app.post("/photos/:filename/like", (req, res) => {
  try {
    const { filename } = req.params;
    const displayName = String(req.body.displayName || "").trim();

    if (!displayName) {
      return res.status(400).json({
        success: false,
        error: {
          code: "DISPLAY_NAME_REQUIRED",
          message: "表示名を入力してください",
        },
      });
    }

    const photos = readPhotosJson();
    const photoIndex = photos.findIndex((photo) => photo.filename === filename);

    if (photoIndex === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: "PHOTO_NOT_FOUND",
          message: "対象の画像が見つかりません",
        },
      });
    }

    const photo = photos[photoIndex];
    const likes = Array.isArray(photo.likes) ? photo.likes : [];
    const alreadyLiked = likes.includes(displayName);

    photo.likes = alreadyLiked
      ? likes.filter((name) => name !== displayName)
      : [...likes, displayName];

    photos[photoIndex] = photo;
    writePhotosJson(photos);

    return res.json({
      success: true,
      likeCount: photo.likes.length,
      likedByCurrentUser: photo.likes.includes(displayName),
    });
  } catch (_error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "LIKE_TOGGLE_FAILED",
        message: "いいねの更新に失敗しました",
      },
    });
  }
});

app.delete("/photos/:filename", (req, res) => {
  try {
    // If ADMIN_TOKEN is configured, require it via Authorization: Bearer <token>
    if (ADMIN_TOKEN) {
      const authHeader = String(req.get("authorization") || "");
      const bearer = authHeader.replace(/^Bearer\s+/i, "");
      const altToken = String(req.get("x-admin-token") || "");

      if (!bearer && !altToken) {
        return res.status(401).json({
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "管理操作には認証トークンが必要です",
          },
        });
      }

      const provided = bearer || altToken;
      if (provided !== ADMIN_TOKEN) {
        return res.status(403).json({
          success: false,
          error: {
            code: "FORBIDDEN",
            message: "認証に失敗しました",
          },
        });
      }
    }
    const { filename } = req.params;
    const filePath = path.join(UPLOAD_DIR, filename);

    const photos = readPhotosJson();
    const target = photos.find((photo) => photo.filename === filename);

    if (!target) {
      return res.status(404).json({
        success: false,
        error: {
          code: "PHOTO_NOT_FOUND",
          message: "対象の画像が見つかりません",
        },
      });
    }

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const nextPhotos = photos.filter((photo) => photo.filename !== filename);
    writePhotosJson(nextPhotos);

    return res.json({
      success: true,
    });
  } catch (_error) {
    return res.status(500).json({
      success: false,
      error: {
        code: "DELETE_FAILED",
        message: "画像の削除に失敗しました",
      },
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
          message: "画像サイズは5MB以下にしてください",
        },
      });
    }
  }

  return res.status(400).json({
    success: false,
    error: {
      code: "BAD_REQUEST",
      message: err.message || "不正なリクエストです",
    },
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
