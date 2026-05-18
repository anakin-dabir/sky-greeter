import { Button, Skeleton } from "@heroui/react";
import { Phone, ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { getFullName } from "../../../utils";
import { ActiveUserAvatar } from "./ActiveUserAvatar";
import { useDispatch } from "react-redux";
import { startCall } from "../../../peer/utils";

export function ChatTopBar({ userDashboard, isOtherUserActive, isTyping, otherUser, isLoading = false, onCallPress }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return (
    <div className="w-full flex items-center justify-between max-sm:px-4 py-5 sm:px-6 border-b border-default-100 bg-white sticky top-0 z-30 shadow-xs">
      {isLoading || !otherUser ? (
        <>
          <div className="flex items-center gap-3">
            <Skeleton className="rounded-full w-10 h-10" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-6 w-24 rounded-lg" />
              <Skeleton className="h-4 w-16 rounded-lg" />
            </div>
          </div>
          <Skeleton className="rounded-full w-20 h-10" />
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <Button
              isIconOnly
              variant="light"
              size="sm"
              onPress={() => navigate((userDashboard ? "/dashboard" : "") + "/chat")}
              className="rounded-full text-default-500"
            >
              <ChevronLeft size={30} />
            </Button>
            <ActiveUserAvatar user={otherUser} isActive={isOtherUserActive} />

            <div className="flex flex-col">
              <span className="text-base font-bold text-gray-700">{getFullName(otherUser)}</span>
              <span className="text-xs text-gray-500">{isTyping ? "Typing..." : otherUser.role || "Concierge"}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              onClick={() => startCall(dispatch, otherUser)}
              variant="flat"
              startContent={<Phone size={18} />}
              color="default"
              radius="full"
              onPress={onCallPress}
            >
              Call
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
