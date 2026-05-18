import { useMemo, useState } from "react";
import { Button, RootContainer, UserAvatar } from "@ui/components";
import { useSelector } from "@ui/hooks";
import { useGetBookingsQuery, useGetKpisQuery, useGetPayoutRequestsQuery, useGetProfileVerificationQuery } from "@ui/api";
import { Edit, Mail, MapPin, Phone, Star, Eye, ChevronRight, Clock, Calendar } from "lucide-react";
import { Link } from "react-router";
import { CheckCheck } from "lucide-react";
import { getFullName } from "@ui/utils";
import { useDayjs } from "@ui/lib";
import { BOOKING_STATUSES } from "@config";

const TABS = ["Profile Overview", "KYC & Verification"];

const formatStatus = s => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1).toLowerCase() : "N/A");

export function ProfilePage() {
  const user = useSelector(state => state.auth.user);
  const { dayjstz } = useDayjs();
  const [activeTab, setActiveTab] = useState(TABS[0]);

  const { data: kpisRes } = useGetKpisQuery();
  const { data: payoutsRes } = useGetPayoutRequestsQuery({ page: 1, limit: 3 });
  const { data: bookingsRes } = useGetBookingsQuery({ page: 1, limit: 20, status: BOOKING_STATUSES.COMPLETED }, { refetchOnMountOrArgChange: true });
  const { data: verificationRes, isLoading: verificationLoading } = useGetProfileVerificationQuery();
  const verification = verificationRes?.data || {};

  const kpisData = kpisRes?.data || {};

  const recentWithdrawals = useMemo(() => {
    const payouts = payoutsRes?.data || [];
    return payouts.slice(0, 3).map(payout => ({
      id: payout?._id ? `PAY-${String(payout._id).slice(-8).toUpperCase()}` : "-",
      method: payout?.payoutMethod ? String(payout.payoutMethod).replace(/_/g, " ") : "-",
      status: formatStatus(payout?.status),
      amount: Number(payout?.amount || 0),
    }));
  }, [payoutsRes?.data]);

  const performanceStats = useMemo(
    () => [
      {
        label: "Overall Rating",
        value: Number(kpisData?.quality?.value || 0).toFixed(1),
        icon: <Star size={16} className="text-[#FFA928] fill-[#FFA928]" />,
      },
      { label: "Assignments Completed", value: Number(kpisData?.volume?.value || 0).toLocaleString() },
      { label: "Total Earnings", value: `$${Number(kpisData?.financial?.value || 0).toLocaleString()}` },
      {
        label: "Member Since",
        value: user?.createdAt ? dayjstz(user.createdAt).format("DD MMM, YYYY") : "-",
      },
    ],
    [kpisData, user?.createdAt, dayjstz]
  );

  const recentReviews = useMemo(() => {
    const bookings = bookingsRes?.data || [];
    return bookings
      .filter(item => Number(item?.reviews?.userReview || 0) > 0)
      .slice(0, 3)
      .map(item => ({
        id: item?._id,
        author: getFullName(item?.user) || "Customer",
        rating: Math.max(1, Math.min(5, Math.round(Number(item?.reviews?.userReview || 0)))),
        comment: item?.reviews?.userRecommendation || item?.passenger?.note || `Completed ${item?.serviceType || "assignment"}.`,
        date: item?.updatedAt ? dayjstz(item.updatedAt).format("YYYY-MM-DD") : "-",
        time: item?.updatedAt ? dayjstz(item.updatedAt).format("h:mm A") : "-",
      }));
  }, [bookingsRes?.data, dayjstz]);

  return (
    <RootContainer>
      <div className="mb-6">
        <h1 className="text-[28px] font-bold text-[#001C34]">Profile</h1>
        <p className="text-[#374758] text-[15px]">Manage your personal information and track your performance.</p>
      </div>

      <div className="w-fit bg-[#FFFFFF] rounded-[24px] p-3 flex gap-4 mb-8">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-full text-[14px] font-semibold transition-all ${activeTab === tab ? "bg-[#D9DDDE] text-[#001C34] border border-[#B0B8BB]" : "text-gray-500 hover:bg-gray-100"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === TABS[0] ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="flex flex-col gap-8">
                <div className="flex flex-row gap-4">
                  <div className="relative">
                    <UserAvatar user={user} className="w-[120px] h-[120px] rounded-full border-2 border-white shadow-md" />
                  </div>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-[28px] font-bold text-[#001C34]">{user?.firstName} {user?.lastName}</h2>
                      <p className="text-[#374758] text-[16px] font-medium">Professional Concierge</p>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-[14px] text-[#374758]">
                        <div className="flex items-center gap-2">
                          <Mail size={16} className="text-gray-400" />
                          <span>{user?.email || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-gray-400" />
                          <span>{user?.profile?.city || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          <span>{user?.phoneNo || "-"}</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      as={Link}
                      to="/profile/edit"
                      variant="bordered"
                      className="w-fit bg-[#F1F5F9] rounded-full border-[#E2E8F0] h-11 px-6 font-medium text-[14px] text-[#374151]"
                      startContent={<Edit size={16} />}
                    >
                      Edit Profile
                    </Button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#001C34] mb-3">Languages:</h3>
                    <div className="flex flex-wrap gap-2 text-[14px] text-[#374758] font-medium">
                      {user?.profile?.languages?.length ? user.profile.languages.join(", ") : "Not provided"}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-[15px] font-bold text-[#001C34] mb-3">Bio:</h3>
                    <p className="text-[14px] text-[#374758] leading-[1.6] font-medium">{user?.profile?.bio || "No bio added yet."}</p>
                  </div>

                  <div>
                    <h3 className="text-[15px] font-bold text-[#001C34] mb-3">Skills & Specializations:</h3>
                    <div className="flex flex-wrap gap-2">
                      {user?.profile?.skills?.length ? (
                        user.profile.skills.map(skill => (
                          <span
                            key={skill}
                            className="px-4 py-1.5 bg-white border border-gray-100 rounded-full text-[12px] font-bold text-[#374758] transition-all hover:border-[#001C34]"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="px-4 py-1.5 bg-white border border-gray-100 rounded-full text-[12px] font-bold text-[#374758]">No skills added</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-[22px] font-bold text-[#001C34]">Recent Withdrawals</h2>
                <Link to="/payments" className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 px-5 py-3 rounded-full text-[14px] font-medium text-[#374758] border border-[#E4E4E7] transition-all">
                  View History <ChevronRight size={16} />
                </Link>
              </div>

              <div className="space-y-4 border-t border-[#E2E8F0] pt-6">
                {recentWithdrawals.length ? (
                  recentWithdrawals.map((tx, idx) => (
                    <div key={`${tx.id}-${idx}`} className="flex items-center justify-between p-6 bg-white border border-[#E4E4E7] rounded-[20px] hover:bg-[#F1F5F9] transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="text-[18px] font-bold text-[#001C34]">{tx.id}</span>
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-[#F0FDF4] text-[#22C55E] border border-[#BBF7D0] rounded-full text-[12px] font-bold">
                            {tx.status} <CheckCheck size={16} />
                          </div>
                        </div>
                        <p className="text-[#6B7280] text-[14px] font-medium">{tx.method}</p>
                      </div>

                      <div className="flex items-center gap-8">
                        <button className="text-[#409EDB] transition-colors" type="button">
                          <Eye size={22} />
                        </button>
                        <span className="text-[24px] font-bold text-[#001C34]">${tx.amount.toFixed(2)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No withdrawals yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
              <h2 className="text-[22px] font-bold text-[#001C34] mb-6">Performance Stats</h2>
              <div className="space-y-5">
                {performanceStats.map((stat, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-[#6B7280] text-[15px] font-medium">{stat.label}</span>
                    <div className="flex items-center gap-1.5">
                      {stat.icon && stat.icon}
                      <span className="text-[#001C34] font-bold text-[16px]">{stat.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
              <h2 className="text-[22px] font-bold text-[#001C34] mb-8">Recent Reviews</h2>
              <div className="space-y-10">
                {recentReviews.length ? (
                  recentReviews.map(review => (
                    <div key={review.id} className="space-y-4 border-b border-[#E2E8F0] pb-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[16px] font-bold text-[#001C34]">{review.author}</h3>
                        <div className="flex items-center gap-0.5">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} size={14} className="text-[#FFA928] fill-[#FFA928]" />
                          ))}
                        </div>
                      </div>
                      <p className="text-[#374758] text-[14px] leading-[1.6] font-medium italic">"{review.comment}"</p>
                      <div className="flex items-center gap-6 text-[12px] text-gray-400 font-medium">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={14} />
                          <span>{review.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} />
                          <span>{review.time}</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No reviews yet.</p>
                )}
              </div>

              <button type="button" className="w-full mt-10 h-14 rounded-full bg-[#F1F5F9] border border-transparent border-[#E2E8F0] transition-all text-[#374758] font-medium text-[15px]">
                View all review
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
            <h2 className="text-[22px] font-bold text-[#001C34] mb-6">Verification Status</h2>
            {verificationLoading ? (
              <div className="space-y-4">
                <div className="h-5 w-2/3 bg-gray-100 rounded animate-pulse" />
                <div className="h-5 w-1/2 bg-gray-100 rounded animate-pulse" />
                <div className="h-5 w-3/4 bg-gray-100 rounded animate-pulse" />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Account Verified</span>
                  <span className={`px-3 py-1 rounded-full text-[12px] font-bold ${verification?.verified ? "bg-[#F0FDF4] text-[#22C55E]" : "bg-[#FEF2F2] text-[#EF4444]"}`}>
                    {verification?.verified ? "Verified" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Legal SSN Submitted</span>
                  <span className="text-[#001C34] font-bold text-[16px]">{verification?.verification?.hasLegalSsn ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Verification Requested</span>
                  <span className="text-[#001C34] font-bold text-[16px]">
                    {verification?.verification?.requestedAt ? dayjstz(verification.verification.requestedAt).format("YYYY-MM-DD") : "-"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Verification Completed</span>
                  <span className="text-[#001C34] font-bold text-[16px]">
                    {verification?.verification?.verifiedAt ? dayjstz(verification.verification.verifiedAt).format("YYYY-MM-DD") : "-"}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-[32px] p-8 border border-gray-100 shadow-sm">
            <h2 className="text-[22px] font-bold text-[#001C34] mb-6">Moderation & Compliance</h2>
            {verificationLoading ? (
              <div className="space-y-4">
                <div className="h-5 w-2/3 bg-gray-100 rounded animate-pulse" />
                <div className="h-5 w-1/2 bg-gray-100 rounded animate-pulse" />
                <div className="h-5 w-3/4 bg-gray-100 rounded animate-pulse" />
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Flagged</span>
                  <span className="text-[#001C34] font-bold text-[16px]">{verification?.moderation?.isFlagged ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Suspended</span>
                  <span className="text-[#001C34] font-bold text-[16px]">{verification?.moderation?.isSuspended ? "Yes" : "No"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Profile Created</span>
                  <span className="text-[#001C34] font-bold text-[16px]">{verification?.createdAt ? dayjstz(verification.createdAt).format("YYYY-MM-DD") : "-"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] text-[15px] font-medium">Last Updated</span>
                  <span className="text-[#001C34] font-bold text-[16px]">{verification?.updatedAt ? dayjstz(verification.updatedAt).format("YYYY-MM-DD") : "-"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </RootContainer>
  );
}
