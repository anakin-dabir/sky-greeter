export const config = {
  JWT: {
    ACCESS_EXP: 30 * 60,
    REFRESH_EXP: 7 * 24 * 60 * 60,
    ALGORITHM: "HS512",
    ISSUER: "sky-greeter",
  },
  REFRESH_PATH: "/api/v1/auth/session",
};
