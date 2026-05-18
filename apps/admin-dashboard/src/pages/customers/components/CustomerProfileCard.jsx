import { DATE_FORMATS } from "@config";
import { Button, Divider, IconText, Rating, ThemeButton, Tooltip, UserAvatar } from "@ui/components";
import { useDisclosure, useCurrency } from "@ui/hooks";
import { getFullName } from "@ui/utils";
import dayjs from "@ui/lib/dayjs";
import { Phone, Mail, MapPin, Calendar } from "lucide-react";
import { Link } from "react-router";
import { ContactModal } from "./ContactModal";

// Status badge colors
const STATUS_COLORS = {
  Arriving: "bg-green-50 text-green-600 border-green-200",
  Connecting: "bg-orange-50 text-orange-600 border-orange-200",
  Departing: "bg-orange-50 text-orange-600 border-orange-200"
};

export function CustomerProfileCard(user) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { formatCurrency } = useCurrency();

  // Use user status or default to "Arriving"
  const status = user?.status || "Arriving";

  return (
    <>
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-4 p-6 flex-1 relative">
        {/* Status Badge - Top Right */}
        <div className="absolute top-6 right-6">
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${STATUS_COLORS[status] || STATUS_COLORS.Arriving}`}>
            {status}
          </span>
        </div>

        {/* User Info */}
        <div className="flex gap-4 items-start">
          <UserAvatar user={user} className="h-14 w-14 rounded-full" />

          <div className="flex flex-col">
            <div className="text-lg text-gray-900 font-bold">{getFullName(user)}</div>
            <Tooltip closeDelay={0} content={user?._id}>
              <div className="text-gray-500 text-sm max-w-[200px] truncate">{user?._id}</div>
            </Tooltip>
          </div>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col gap-3">
          <IconText text={user?.address?.city || "New York, NY"} Icon={MapPin} iconClassName="text-gray-400" textClassName="text-gray-600" />
          <IconText text={user?.email} Icon={Mail} iconClassName="text-gray-400" textClassName="text-gray-600" />
          <IconText text={user?.phoneNo} Icon={Phone} iconClassName="text-gray-400" textClassName="text-gray-600" />
        </div>

        <Divider />

        {/* Stats */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col">
              <div className="text-2xl font-bold text-gray-900">{Number(user?.analytics?.count || 0)}</div>
              <div className="text-gray-500 text-sm">Total Bookings</div>
            </div>

            <div className="flex flex-col text-right">
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(user?.analytics?.spent)}
              </div>
              <div className="text-gray-500 text-sm">Total Spent</div>
            </div>
          </div>

          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col">
              <div className="text-xl font-bold text-gray-900">{Number(user?.analytics?.rating || 0).toFixed(1)}</div>
              <Rating readOnly value={Number(user?.analytics?.rating || 0)} size="sm" />
            </div>

            <div className="flex flex-col text-right">
              <div className="flex items-center gap-1 text-gray-500 text-sm justify-end">
                <Calendar size={14} className="text-gray-400" />
                <span>Joined {dayjs(user?.createdAt).format(DATE_FORMATS.GLOBAL)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-auto">
          <ThemeButton
            as={Link}
            size="lg"
            to={`/customers/${user?._id}`}
            className="flex-1 py-3 rounded-full bg-[#001C34] text-white font-medium"
          >
            View Profile
          </ThemeButton>
          <Button
            onPress={onOpen}
            className="flex-1 py-3 rounded-full border border-gray-300 bg-gray-50 text-gray-700 font-medium hover:bg-gray-100"
          >
            Contact User
          </Button>
        </div>
      </div>

      {/* Contact Modal */}
      <ContactModal
        isOpen={isOpen}
        onClose={onClose}
        customerName={getFullName(user)}
        customerEmail={user?.email}
      />
    </>
  );
}
