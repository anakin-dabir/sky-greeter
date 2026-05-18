import { useSelector } from "react-redux";

export function LockLoader() {
  const loading = useSelector(state => state.option.loading);

  return loading ? (
    <div className="bg-black/[0.05] z-[100] fixed h-screen w-screen flex items-center justify-center">
      <div className="loader z-[102]" />
    </div>
  ) : null;
}
