import { useSelector } from "@ui/hooks";
import Temp from "../LangSwitcher";
import ProfileDropdown from "../ProfileDropdown";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";

export function UserProfileDropdown({ sidebar }) {
  const { t } = useTranslation();
  const { sessionValid = false, loading, user } = useSelector(state => state.auth);

  return (
    <div className={`justify-end gap-2 ${sidebar ? "flex" : "hidden md:flex"}`}>
      {loading ? (
        <div className="w-[138px] h-[38px] rounded-lg animate-pulse bg-gray-700" />
      ) : sessionValid ? (
        <ProfileDropdown user={user} />
      ) : (
        <>
          <Link to={"/login"} className="px-5 py-1.5 rounded-full btn-secondary text-center">
            {t("header.login")}
          </Link>

          <Link to={"/register"} className="px-5 py-1.5 rounded-full btn-primary text-center">
            {t("header.register")}
          </Link>
        </>
      )}

      <span className="-mr-5 flex items-center">
        <Temp />
      </span>
    </div>
  );
}
