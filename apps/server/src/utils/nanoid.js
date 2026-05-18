import { customAlphabet } from "nanoid";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const generateNanoId = (prefix = "WG") => {
  const year = new Date().getFullYear();
  const nanoid = customAlphabet(alphabet, 6);

  return `${prefix}${year}-${nanoid()}`;
};
