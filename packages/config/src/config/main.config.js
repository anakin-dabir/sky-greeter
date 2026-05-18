export const EMPTY_WRAPPER_HEIGHT_CLASSNAME = 587;

export const API_URL = {
  BASE: "/api/v1",  // Use relative path - Vite proxy will handle it
  CLIENT: "",
};

export const BASE_URL = {
  isDev: process.env.NODE_ENV === "development",
  ASSETS_URL: "https://assets.worldwidegreeter.com",
  AIRPORT(country) {
    return this.isDev ? `/public/airports/${country}.json` : `${this.ASSETS_URL}/airports/${country}.json`;
  },
  IMAGES(fileName) {
    return this.isDev ? `/public/images/${fileName}` : `${this.ASSETS_URL}/images/${fileName}`;
  },
  ASSETS(fileName) {
    return this.isDev ? `/public${fileName}` : `${this.ASSETS_URL}${fileName}`;
  },
};

export const GOOGLE_OAUTH_CLIENT_ID = "504384720931-ajvijt23kblp0vjdvinnk0q8ttrqqqea.apps.googleusercontent.com";

export const SOCKET = {
  BASE_URL: import.meta.env?.VITE_SOCKET_URL || "",
  SOCKET_PATH: "/socket.io",
};
