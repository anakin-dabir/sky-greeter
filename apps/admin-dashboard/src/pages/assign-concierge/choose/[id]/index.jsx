import { RootContainer, EmptyContent } from "@ui/components";
import { useGetConciergesToAssignQuery } from "@ui/api";
import { useParams, Link } from "react-router";
import { ConciergeSelectCard } from "../components/ConciergeSelectCard";
import { ChevronRight, Loader2 } from "lucide-react";

export default function AssignConciergeStep2() {
    const { id } = useParams();
    const { data, isLoading: isConciergeLoading, isFetching: isConciergeFetching } = useGetConciergesToAssignQuery({
        page: 1,
        limit: 1000,
    });
    const concierges = data?.data || [];
    const isLoading = isConciergeLoading || isConciergeFetching;

    return (
        <RootContainer>
            {/* Custom Header with Breadcrumbs */}
            <div className="flex items-center gap-4 mb-8">
                <Link to="/assign-concierge" className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-[#111827] font-bold transition-all text-[14px] shadow-sm">
                    <span className="text-[18px]">&lt;</span> Back
                </Link>
                <div className="flex items-center gap-3 text-[20px] ml-2">
                    <span className="text-[#6B7280] font-medium">Assign Concierge</span>
                    <ChevronRight size={22} className="text-[#A3ADB8]" />
                    <span className="text-[#3BA1E0] font-bold opacity-90">Choose Conceirge</span>
                </div>
            </div>

            {/* STEP PROGRESS BAR */}
            <div className="mb-10 w-full bg-[#F3F7F9] p-5 rounded-[20px] border border-[#E5EBF0]">
                <div className="flex items-center justify-between text-[13px] font-bold">

                    {/* STEP 1 — COMPLETED */}
                    <div className="flex items-center gap-2.5">
                        <div className="w-[28px] h-[28px] rounded-full bg-[#4BB543] text-white flex items-center justify-center text-[14px]">
                            ✓
                        </div>
                        <span className="text-[#4BB543]">Pick Assignments</span>
                    </div>

                    <div className="flex-1 border-t-2 border-dotted border-[#4BB543] mx-4 opacity-50" />

                    {/* STEP 2 — CURRENT */}
                    <div className="flex items-center gap-2.5">
                        <div className="w-[28px] h-[28px] rounded-full bg-[#3BA1E0] text-white flex items-center justify-center text-[14px]">
                            2
                        </div>
                        <span className="text-[#3BA1E0]">Choose Concierge</span>
                    </div>

                    <div className="flex-1 border-t-2 border-dotted border-[#C3CCD5] mx-4" />

                    {/* STEP 3 — UPCOMING */}
                    <div className="flex items-center gap-2.5 opacity-50">
                        <div className="w-[28px] h-[28px] rounded-full bg-[#A3ADB8] text-white flex items-center justify-center text-[14px]">
                            3
                        </div>
                        <span className="text-gray-600">Assignment Details</span>
                    </div>

                    <div className="flex-1 border-t-2 border-dotted border-[#C3CCD5] mx-4" />

                    {/* STEP 4 — UPCOMING */}
                    <div className="flex items-center gap-2.5 opacity-50">
                        <div className="w-[28px] h-[28px] rounded-full bg-[#A3ADB8] text-white flex items-center justify-center text-[14px]">
                            4
                        </div>
                        <span className="text-gray-600">Assignment Status</span>
                    </div>

                </div>
            </div>

            <div className="overflow-x-hidden">
                <h2 className="sr-only">Concierge List</h2>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                    </div>
                ) : concierges.length === 0 ? (
                    <EmptyContent heading="No concierges available" />
                ) : (
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 pb-10">
                        {concierges.map((user) => (
                            <ConciergeSelectCard
                                key={user._id}
                                user={user}
                                bookingId={id}
                            />
                        ))}
                    </div>
                )}
            </div>
        </RootContainer>
    );
}
