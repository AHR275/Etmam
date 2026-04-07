import { PutObjectCommand } from "@aws-sdk/client-s3";

import { r2 } from "../../shared/databases/r2.js";
import ENV from "../../shared/config.js";

const ALLOWED_AVATAR_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export function isAllowedAvatarType(contentType) {
  return ALLOWED_AVATAR_TYPES.has(contentType);
}

export async function uploadAvatarBufferToR2({ userId, buffer, contentType }) {
  if (!userId) {
    throw new Error("userId is required");
  }

  if (!buffer) {
    throw new Error("buffer is required");
  }

  if (!isAllowedAvatarType(contentType)) {
    throw new Error("Unsupported image type");
  }

  const objectKey = `avatars/${userId}/avatar`;

  await r2.send(
    new PutObjectCommand({
      Bucket: ENV.R2_BUCKET_AVATARS,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
    })
  );

  const publicUrl = `${ENV.R2_PUBLIC_URL}/${objectKey}?v=${Date.now()}`;

  return {
    objectKey,
    publicUrl,
  };
}

export async function copyRemoteAvatarToR2({ userId, url }) {
  if (!url) {
    return null;
  }

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch remote avatar: ${response.status}`);
  }

  const contentType = response.headers.get("content-type")?.split(";")[0]?.trim();

  if (!isAllowedAvatarType(contentType)) {
    throw new Error("Unsupported remote avatar type");
  }

  const arrayBuffer = await response.arrayBuffer();

  return uploadAvatarBufferToR2({
    userId,
    buffer: Buffer.from(arrayBuffer),
    contentType,
  });
}
