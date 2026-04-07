import { SERVER_URL } from "./config";

function validateImage(file) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!allowed.includes(file.type)) {
    throw new Error("Only JPG, PNG, or WEBP images allowed");
  }

  if (file.size > 2 * 1024 * 1024) {
    throw new Error("Max file size is 2MB");
  }
}


export default async function uploadAvatar(file, existingPublicId = null) {
  if (!file) return null;

  validateImage(file);

  const formData = new FormData();
  formData.append("image", file);

  if (existingPublicId) {
    formData.append("public_id", existingPublicId);
  }

  const res = await fetch(`${SERVER_URL}/users/profile/avatar`, {
    method: "PUT",
    credentials: "include",
    body: formData,
  });

  const data = await res.json();
  return data;
}
