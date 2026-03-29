const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function fetchPhotos() {
  const res = await fetch(`${API_BASE_URL}/photos`);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "画像一覧の取得に失敗しました");
  }

  return data.photos.map((photo) => ({
    ...photo,
    fullUrl: `${API_BASE_URL}${photo.url}`,
  }));
}

export async function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("photo", file);

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "画像のアップロードに失敗しました");
  }

  return {
    ...data.photo,
    fullUrl: `${API_BASE_URL}${data.photo.url}`,
  };
}

export async function deletePhoto(filename) {
  const res = await fetch(`${API_BASE_URL}/photos/${filename}`, {
    method: "DELETE",
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "画像の削除に失敗しました");
  }

  return true;
}
