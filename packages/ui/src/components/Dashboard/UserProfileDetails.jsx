import { Mail, Phone } from "lucide-react";
import { cn, getFullName } from "../../utils";
import { Container, Skeleton, IconText, Divider, UserAvatar } from "..";
import { DATE_FORMATS } from "../../../../config";
import { useDayjs } from "../../lib";

/**
 * @param {object} props
 * @param {object} props.user
 * @param {boolean} [props.loading]
 * @param {import("react").ReactElement} props.rightContent
 */
export function UserProfileDetails({ user, loading, rightContent }) {
  const { dayjstz } = useDayjs();
  return (
    <Container>
      <div className="flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div className="flex flex-row items-center gap-4">
          <Skeleton loading={loading} className="rounded-full shrink-0">
            <UserAvatar user={user} className="h-16 w-16" />
          </Skeleton>

          <div className={cn("flex flex-col", loading && "gap-1.5")}>
            <Skeleton loading={loading}>
              <div className="text-2xl font-bold text-gray-700">{getFullName(user)}</div>
            </Skeleton>
            <Skeleton loading={loading}>
              <IconText text={user?.email} Icon={Mail} />
            </Skeleton>
          </div>
        </div>

        {rightContent && rightContent}
      </div>

      <Divider />

      <div className="flex flex-col gap-1.5">
        <div className="text-lg font-semibold text-gray-700">Profile Details</div>

        <div className="flex flex-col md:flex-row md:justify-between gap-2">
          <div className="flex flex-col gap-2">
            <Skeleton loading={loading} className="w-fit">
              <IconText text={user?.email} Icon={Mail} containerClassName="text-gray-500" />
            </Skeleton>
            <Skeleton loading={loading}>
              <IconText text={user?.phoneNo} Icon={Phone} containerClassName="text-gray-500" />
            </Skeleton>
            <div className="flex flex-col" hidden={!user?.profile?.languages?.length}>
              <div className="text-gray-600 font-semibold">Languages:</div>
              <div className="text-gray-500 max-w-2xl">{user?.profile?.languages?.join(", ")}</div>
            </div>
            <div className="flex flex-col" hidden={!user?.profile?.bio}>
              <div className="text-gray-600 font-semibold">Bio:</div>
              <div className="text-gray-500 max-w-2xl">{user?.profile?.bio}</div>
            </div>
            <div className="flex flex-col" hidden={!user?.profile?.specialRequest}>
              <div className="text-gray-600 font-semibold">Special Request:</div>
              <div className="text-gray-500 max-w-2xl">{user?.profile?.specialRequest}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1">
              <span className={"text-gray-600 font-semibold"}>Member Since:</span>
              <Skeleton as loading={loading} className="min-w-28">
                <span className="text-gray-500">{dayjstz(user?.createdAt).format(DATE_FORMATS.GLOBAL)}</span>
              </Skeleton>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
