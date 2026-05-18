import { DollarSign, Calendar, Star, CreditCard } from "lucide-react";
import dayjs from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config";
import { useCurrency } from "@ui/hooks";

export function Overview({ customer, bookings = [], lastBooking, loading = false }) {
  const { formatCurrency } = useCurrency();
  const stats = [
    {
      label: "Total Spent",
      value: formatCurrency(customer?.totalSpent),
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      label: "Total Bookings",
      value: Number(customer?.totalBookings || bookings.length || 0),
      icon: Calendar,
      color: "text-blue-500",
    },
    {
      label: "Average Rating",
      value: Number(customer?.averageRating || 0).toFixed(1),
      icon: Star,
      color: "text-yellow-500",
    },
  ];

  const booking = lastBooking || bookings?.[0];
  const timeline = [
    {
      title: "Joined Worldwide Greeter",
      date: customer?.createdAt ? dayjs(customer.createdAt).format(DATE_FORMATS.GLOBAL) : "-",
      icon: Calendar,
      iconColor: "text-orange-400",
    },
    {
      title: "Last Booking",
      date: booking?.createdAt ? dayjs(booking.createdAt).format(DATE_FORMATS.GLOBAL) : "-",
      icon: CreditCard,
      iconColor: "text-green-400",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-[24px] border border-gray-100 p-8 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[#6B7280] text-[15px] font-medium">{stat.label}</span>
              <stat.icon size={22} className={stat.color} />
            </div>
            <div className="text-[36px] font-bold text-[#111827]">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 p-10 shadow-sm flex flex-col gap-8">
        <h3 className="text-[24px] font-bold text-[#111827]">Customer Timeline</h3>

        <div className="border border-gray-100 rounded-[24px] p-6 flex flex-col gap-1">
          <span className="text-[14px] text-[#6B7280]">Latest Booking</span>
          <span className="text-[18px] font-bold text-[#111827]">{loading ? "Loading..." : booking?.bookingId || "-"}</span>
          <span className="text-[14px] text-[#6B7280]">
            {loading ? "" : booking?.serviceType || "-"} {booking?.status ? `• ${String(booking.status).replaceAll("_", " ")}` : ""}
          </span>
        </div>

        <div className="flex flex-col gap-4">
          {timeline.map((item, idx) => (
            <div key={idx} className="border border-gray-100 rounded-[24px] p-6 flex items-center gap-6">
              <div className="p-3">
                <item.icon size={24} className={item.iconColor} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[15px] font-bold text-[#111827]">{item.title}</span>
                <span className="text-[13px] text-[#6B7280]">{item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
