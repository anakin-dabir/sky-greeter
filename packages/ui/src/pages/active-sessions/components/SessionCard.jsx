import { parseUserAgent } from "../utils/parseUseAgent";
import { renderDeviceIcon } from "../utils/renderDeviceIcon";
import { IconText } from "../../../components";
import { useDayjs } from "../../../lib";
import { Globe, Laptop, Smartphone, Clock } from "lucide-react";
import { cn } from "@heroui/react";

export function SessionCard({ current, userAgent, createdAt }) {
  const info = parseUserAgent(userAgent);
  const { smartFormat } = useDayjs();

  let displayDeviceName = "Unknown Device";

  if (info.deviceModel) {
    if (info.deviceVendor && info.deviceModel.toLowerCase().startsWith(info.deviceVendor.toLowerCase())) {
      displayDeviceName = info.deviceModel;
    } else if (info.deviceVendor) {
      displayDeviceName = `${info.deviceVendor} ${info.deviceModel}`;
    } else {
      displayDeviceName = info.deviceModel;
    }
  } else {
    const type = info.deviceType || "Device";
    displayDeviceName = type.charAt(0).toUpperCase() + type.slice(1);
  }

  const DeviceIcon = renderDeviceIcon(info.deviceType);
  const isApp = info.browser.includes("Worldwide Greeter");
  const BrowserIcon = isApp ? Smartphone : Globe;

  return (
    <div className={`rounded-xl flex flex-col gap-3 p-4 border border-gray-300 overflow-hidden ${current ? "bg-[#E2E8F0]" : "bg-white"}`}>
      <div className="flex flex-col items-start xs:flex-row xs:items-center gap-1 sm:!gap-3">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black-heading border border-gray-200 shadow-sm">
          <DeviceIcon size={18} />
        </div>

        <div className="text-xl font-semibold text-gray-700">{displayDeviceName}</div>

        {current && <div className="px-2 py-1.5 text-xs rounded-full bg-primary text-white">Current Session</div>}
      </div>

      <div className={cn("flex flex-col gap-1.5", "sm:pl-1.5")}>
        <IconText iconSize={20} Icon={BrowserIcon} text={info.browser} textClassName="text-base" />
        <IconText iconSize={20} Icon={info.os.includes("Android") || info.os.includes("iOS") ? Smartphone : Laptop} text={info.os} textClassName="text-base" />
        <IconText iconSize={20} Icon={Clock} text={smartFormat(createdAt)} textClassName="text-base" />
      </div>
    </div>
  );
}
