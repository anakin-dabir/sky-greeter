import { BASE_URL } from "../../../config/index.js";

export function getImageUrl(url) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  if (url.startsWith("/")) {
    return url;
  }

  return BASE_URL.IMAGES(url);
}

export function getAssetUrl(url) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return BASE_URL.ASSETS(url);
}
