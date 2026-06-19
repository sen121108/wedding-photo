const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function fetchPhotos(displayName) {
  const query = new URLSearchParams();
  if (displayName) {
    query.set("displayName", displayName);
  }

  const res = await fetch(`${API_BASE_URL}/photos?${query.toString()}`);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "画像一覧の取得に失敗しました");
  }

  return data.photos.map((photo) => ({
    ...photo,
    fullUrl: `${API_BASE_URL}${photo.url}`,
  }));
}

export async function uploadPhoto(file, displayName) {
  const formData = new FormData();
  formData.append("photo", file);
  formData.append("displayName", displayName);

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

export async function toggleLike(filename, displayName) {
  const res = await fetch(`${API_BASE_URL}/photos/${filename}/like`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ displayName }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "いいねの更新に失敗しました");
  }

  return data;
}

export async function deletePhoto(filename, adminToken) {
  const headers = {};
  if (adminToken) {
    headers["Authorization"] = `Bearer ${adminToken}`;
  }

  const res = await fetch(`${API_BASE_URL}/photos/${filename}`, {
    method: "DELETE",
    headers,
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error?.message || "画像の削除に失敗しました");
  }

  return true;
}
