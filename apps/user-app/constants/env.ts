const IP = "192.168.1.146";
export const __DEV__ = process.env.NODE_ENV === "development";

export const API_URL = {
  BASE: __DEV__ ? `http://${IP}:5000/api/v1` : "https://api.worldwidegreeter.com/api/v1",
};

export const BASE_URL = {
  BASE_URL: __DEV__ ? `http://${IP}:5000` : "https://assets.worldwidegreeter.com",
  AIRPORT: (country: string) => `https://assets.worldwidegreeter.com/airports/${country}.json`,
  IMAGES(fileName: string) {
    return __DEV__ ? `${this.BASE_URL}/public/images/${fileName}` : `${this.BASE_URL}/images/${fileName}`;
  },
  SOCKET: __DEV__ ? `http://${IP}:5000` : "https://socket.worldwidegreeter.com",
};

export const PRIVACY_POLICY_URL = "https://www.worldwidegreeter.com/PrivacyPolicy";
