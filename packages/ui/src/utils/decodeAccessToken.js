import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

export function decodeAccessToken() {
  const token = Cookies.get("accessToken");
  if (!token) return { user: null, isAuthenticated: false };

  try {
    const decoded = jwtDecode(token);
    return { user: decoded.user, isAuthenticated: true, exp: decoded.exp };
  } catch (err) {
    return { user: null, isAuthenticated: false };
  }
}
