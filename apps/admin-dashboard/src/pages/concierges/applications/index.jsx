import {
  Container,
  MainHeadingAndCTA,
  RootContainer,
  Table,
  Tooltip,
  StatusChip,
} from "@ui/components";

import {
  useGetConciergeApplicationsQuery,
  useApproveConciergeApplicationMutation,
  useRejectConciergeApplicationMutation,
} from "@ui/api";

import { useNavigate } from "react-router";
import { Eye } from "lucide-react";
import dayjs from "@ui/lib/dayjs";
import { useState } from "react";

const HEADER_COLUMNS = [
  { name: "name", label: "Name & Email" },
  { name: "phoneNo", label: "Phone", align: "center" },
  { name: "status", label: "Status", align: "center" },
  { name: "createdAt", label: "Submitted", align: "center" },
  { name: "actions", label: "Actions", align: "end" },
];

export default function ConciergeApplicationsPage() {
  const [activeTab, setActiveTab] = useState("pending"); // "pending" | "processed"

  const { data, isLoading, refetch } = useGetConciergeApplicationsQuery();
  const navigate = useNavigate();

  const [approveConcierge] = useApproveConciergeApplicationMutation();
  const [rejectConcierge] = useRejectConciergeApplicationMutation();

  const applications = data?.data || [];

  const pendingApps = applications.filter((a) => a.status === "PENDING");
  const processedApps = applications.filter(
    (a) => a.status === "APPROVED" || a.status === "REJECTED"
  );

  // 🔥 Auto-refresh after approve/reject
  const handleApprove = async (id) => {
    try {
      await approveConcierge({ id }).unwrap();
      await refetch();
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectConcierge({ id }).unwrap();
      await refetch();
    } catch (err) {
      console.error("Reject failed", err);
    }
  };

  // Which list should be shown based on tab?
  const items = activeTab === "pending" ? pendingApps : processedApps;

  return (
    <RootContainer>
      <MainHeadingAndCTA
        backButton
        backButtonHref="/concierges"
        heading="Concierge Applications"
        description="Review, approve, or reject concierge applicants"
      />

      <Container heading="Applications">

        {/* ⭐ TOP TABS */}
        <div className="flex gap-3 mb-6">
          <button
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === "pending"
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700"
              }`}
            onClick={() => setActiveTab("pending")}
          >
            Pending ({pendingApps.length})
          </button>

          <button
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === "processed"
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700"
              }`}
            onClick={() => setActiveTab("processed")}
          >
            Processed ({processedApps.length})
          </button>
        </div>

        {/* TABLE */}
        <Table
          hideHoveringOnRow
          headerColumns={HEADER_COLUMNS}
          items={items}
          isLoading={isLoading}
          searchFilterItemPlaceholder="Search by email or name"
          searchFilterKeys={["email", "firstName", "lastName"]}
          renderCell={{
            name: ({ item }) => (
              <div className="flex flex-col">
                <div className="text-gray-700 font-medium">
                  {item.firstName} {item.lastName}
                </div>
                <div className="text-gray-500 text-sm">{item.email}</div>
              </div>
            ),

            phoneNo: ({ value }) => (
              <div className="text-center text-gray-700">{value}</div>
            ),

            status: ({ value }) => (
              <div className="flex justify-center">
                <StatusChip status={value} />
              </div>
            ),

            createdAt: ({ value }) =>
              dayjs(value).format("YYYY-MM-DD"),

            actions: ({ item }) => (
              <div className="flex items-center justify-end gap-3">

                {/* View */}
                <Tooltip content="View Details">
                  <button
                    className="text-[#409EDB] transition"
                    onClick={() =>
                      navigate(`/concierges/applications/${item._id}`)
                    }
                  >
                    <Eye size={18} />
                  </button>
                </Tooltip>

                {/* Approve/Reject only for pending */}
                {item.status === "PENDING" && (
                  <>
                    <button
                      onClick={() => handleApprove(item._id)}
                      className="
                        flex items-center gap-2
                        bg-green-500 hover:bg-green-600
                        text-white text-sm font-medium
                        px-4 py-1.5 rounded-full
                        shadow-sm transition
                      "
                    >
                      ✓ Approve
                    </button>

                    <button
                      onClick={() => handleReject(item._id)}
                      className="
                        flex items-center gap-2
                        bg-red-600 hover:bg-red-700
                        text-white text-sm font-medium
                        px-4 py-1.5 rounded-full
                        shadow-sm transition
                      "
                    >
                      ✕ Denied
                    </button>
                  </>
                )}
              </div>
            ),
          }}
        />
      </Container>
    </RootContainer>
  );
}
