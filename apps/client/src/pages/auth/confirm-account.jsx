import { useLazyVerifyAccountQuery } from "@ui/api";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { useEffect } from "react";
import { Loader, InvalidToken } from "@ui/components";
import SuccessSvg from "@ui/assets/svg/success.svg";

export function ConfirmAccountPage() {
  const { token } = useParams();
  if (!token || token?.length < 11) return <InvalidToken />;

  const [verifyToken] = useLazyVerifyAccountQuery();
  const [loading, loadingSet] = useState(true);
  const [valid, validSet] = useState(false);

  useEffect(() => {
    async function verify() {
      try {
        const result = await verifyToken({ token });
        if (result.data) validSet(true);
      } catch (err) {
        validSet(false);
      } finally {
        loadingSet(false);
      }
    }

    verify();
  }, [token]);

  return loading ? (
    <Loader />
  ) : !valid ? (
    <InvalidToken />
  ) : (
    <div className="bg-white-background w-full h-screen flex items-center justify-center">
      <div className={`rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] xs:w-[660px]`}>
        <div className="flex flex-col gap-4 items-center text-center">
          <img src={SuccessSvg} className="size-32" />
          <div className="text-4xl font-bold text-gray-700">Account verified</div>
          <div className="text-gray-600">Your email has been successfully confirmed. You can now log in to your Worldwide Greeter account</div>

          <Link to="/login" className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}>
            Click to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
