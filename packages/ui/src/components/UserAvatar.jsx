import { Avatar } from "@heroui/react";
import { getImageUrl } from "../utils/getImageUrl";
import { getFullName } from "../utils";

export function UserAvatar({ user, className = "", color = "default", isBordered = true, ...props }) {
  if (!user) return <Avatar className={className} {...props} />;

  const imageSrc = getImageUrl(user.img_url);

  const displayName = getFullName(user);

  return (
    <Avatar
      {...props}
      src={imageSrc}
      showFallback={true}
      name={displayName}
      isBordered={isBordered}
      color={color}
      className={`transition-transform ${className}`}
    />
  );
}
