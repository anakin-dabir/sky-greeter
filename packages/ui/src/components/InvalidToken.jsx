import FailureSvg from "../assets/svg/failure.svg";
import { useNavigate } from "react-router";

export function InvalidToken() {
  const navigate = useNavigate();
  return (
    <div className="bg-white-background w-full h-screen flex items-center justify-center">
      <div className={`rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] xs:w-[660px]`}>
        <div className="flex flex-col gap-4 items-center text-center">
          <img src={FailureSvg} className="size-32" />
          <div className="text-4xl font-bold text-gray-700">Invalid or Expired Link</div>
          <div className="text-gray-600">This link cannot be used. It may have expired or is invalid.</div>
          <button onClick={() => navigate("/")} className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
