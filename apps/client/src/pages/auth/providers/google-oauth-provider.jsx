import { GOOGLE_OAUTH_CLIENT_ID } from "@config";
import { GoogleOAuthProvider as OAuthProvider } from "@react-oauth/google";

export function GoogleOAuthProvider({ children }) {
  return <OAuthProvider clientId={GOOGLE_OAUTH_CLIENT_ID}>{children}</OAuthProvider>;
}
