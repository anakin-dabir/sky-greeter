import { useEffect } from "react";
import { useSelector } from "react-redux";
import { i18n } from "../i18n";

const LANGUAGE_MAP = {
  English: "en",
  Spanish: "es",
  French: "fr",
};

function toLangCode(value) {
  if (!value) return null;
  return LANGUAGE_MAP[value] || (value.length <= 3 ? value : null);
}

/**
 * Syncs i18n language with user preferences. Call i18n.changeLanguage when
 * user changes language in Settings so the UI updates immediately.
 */
export function PreferencesSync() {
  const language = useSelector(state => state.auth?.user?.userPreferences?.language);

  useEffect(() => {
    const code = toLangCode(language);
    if (code && i18n.language?.split("-")[0] !== code) {
      i18n.changeLanguage(code);
    }
  }, [language]);

  return null;
}
