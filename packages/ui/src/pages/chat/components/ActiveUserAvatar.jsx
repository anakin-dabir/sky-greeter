import { Badge } from "@heroui/react";
import { UserAvatar } from "../../../components";

export function ActiveUserAvatar({ user, isActive = false, ...props }) {
  return (
    <Badge size="lg" color={isActive ? "success" : "default"} content="" placement="bottom-right" shape="circle">
      <UserAvatar user={user} {...props} />
    </Badge>
  );
}
