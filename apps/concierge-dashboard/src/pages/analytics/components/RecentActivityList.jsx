import { Container } from "@ui/components";
import { MapPin } from "lucide-react";
import { useGetRecentActivityBookingsQuery } from "@ui/api";
import { useMemo } from "react";
import { useDayjs } from "@ui/lib";
import { getFullName } from "@ui/utils";

export function RecentActivityList() {
    const { smartFormat } = useDayjs();
    const { data: recentRes } = useGetRecentActivityBookingsQuery();

    const activities = useMemo(() => {
        const records = recentRes?.data || [];
        return records.map(item => ({
            id: item?._id,
            name: getFullName(item?.user) || getFullName(item?.concierge) || "Customer",
            service: item?.serviceType || "-",
            bookingId: item?.bookingId || item?._id,
            time: item?.createdAt ? smartFormat(item.createdAt) : "-",
            location: item?.flight?.airport?.code || item?.flight?.airport?.name || "-",
        }));
    }, [recentRes?.data, smartFormat]);

    return (
        <Container heading="Recent Activity" description="Latest customer bookings and their status">
            <div className="flex flex-col gap-4 mt-2">
                {activities.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start gap-3">
                            <div className="mt-1.5 w-2.5 h-2.5 bg-green-500 rounded-full shrink-0" />
                            <div>
                                <div className="font-bold text-[#001C34]">{item.name}</div>
                                <div className="text-sm text-gray-500 mt-1">
                                    {item.bookingId} • {item.service}
                                </div>
                            </div>
                        </div>

                        <div className="text-right">
                            <div className="flex items-center justify-end gap-1.5 text-[#001C34] font-bold text-sm">
                                <MapPin size={14} className="text-gray-400" />
                                {item.location}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">{item.time}</div>
                        </div>
                    </div>
                ))}
            </div>
        </Container>
    );
}
