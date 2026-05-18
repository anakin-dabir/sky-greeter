import { BASE_URL } from "@/constants";

export function getImageUrl(url: string) {
  if (!url) return "";

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return BASE_URL.IMAGES(url);
}
