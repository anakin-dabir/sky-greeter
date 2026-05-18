import jwt from "jsonwebtoken";
import { config } from "../config/index.js";
import { getTimeStamp } from "./generators.js";
import { AppError } from "../response/index.js";

export const accessTokenSignOption = { secret: process.env.JWT_ACCESS_SECRET };
export const refreshTokenSignOption = { secret: process.env.JWT_REFRESH_SECRET };
export const customTokenSignOption = { secret: process.env.JWT_TOKEN_SECRET };

export const accessTokenTimeStamp = () => ({ exp: getTimeStamp(config.JWT.ACCESS_EXP).unix(), iat: getTimeStamp().unix() });
export const refreshTokenTimeStamp = () => ({ exp: getTimeStamp(config.JWT.REFRESH_EXP).unix(), iat: getTimeStamp().unix() });
export const customTokenTimeStamp = expSeconds => ({
  iat: getTimeStamp().unix(),
  exp: getTimeStamp(expSeconds).unix(),
});

/**
 * @param {object} payload
 * @param {{secret: string}} options
 * @param {{exp: number, iat: number}} timeStamp
 */
export const signJwtToken = (payload, options, timeStamp) => {
  const { secret } = options;
  return jwt.sign({ ...timeStamp, ...payload }, secret, {
    algorithm: config.JWT.ALGORITHM,
    issuer: config.JWT.ISSUER,
  });
};

export const verifyJwtToken = (token, options) => {
  try {
    const { secret } = options || {};
    const payload = jwt.verify(token, secret, {
      algorithms: [config.JWT.ALGORITHM],
      issuer: config.JWT.ISSUER,
    });
    return payload;
  } catch (err) {
    throw new Error("Invalid Authentication Token");
  }
};

export const signAccessAndRefreshTokens = payload => {
  return {
    accessToken: signJwtToken(payload, accessTokenSignOption, accessTokenTimeStamp()),
    refreshToken: signJwtToken(payload, refreshTokenSignOption, refreshTokenTimeStamp()),
  };
};

export const hasTokenExpired = payload => {
  return !payload.exp || getTimeStamp().unix() > Number(payload.exp);
};

export const verifyJwtTokenAndCheckExpiry = (token, options = {}) => {
  try {
    const payload = verifyJwtToken(token, options);
    if (hasTokenExpired(payload)) throw new Error("Token has expired");

    return payload;
  } catch (err) {
    throw new AppError("Invalid or Expired Token", 400);
  }
};
