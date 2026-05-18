import { Spinner, EmptyContent } from "@ui/components";
import { getFullName } from "@ui/utils";
import { MapPin, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router";

export function ConciergeStatusWidget({ concierges = [], loading }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center min-h-[300px]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Concierge Team Status</h3>
          <p className="text-gray-500">Current availability and assignments</p>
        </div>
        <Link to="/concierges" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
          View More <ChevronRight size={16} />
        </Link>
      </div>

      {concierges.length > 0 ? (
        <div className="flex flex-col gap-4">
          {concierges.map((concierge) => (
            <div
              key={concierge._id}
              onClick={() => navigate("/concierges")}
              className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full ${getAvailabilityColor(concierge.availabilityStatus)}`} />
                <div>
                  <div className="font-semibold text-gray-800">{getFullName(concierge)}</div>
                  <div className="text-sm text-gray-500">{formatAvailabilityLabel(concierge.availabilityStatus || "Available")}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-700 flex items-center justify-end gap-1">
                  <MapPin size={16} className="text-gray-400" /> {concierge.location || "N/A"}
                </div>
                <div className="text-sm text-gray-500">{concierge.activeassignments === 0 ? "Inactive" : `${concierge.activeassignments} active`}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyContent heading="No concierges" />
      )}
    </div>
  );
}

function getAvailabilityColor(status) {
  switch (normalizeStatus(status)) {
    case "AVAILABLE":
      return "bg-green-500";
    case "UNAVAILABLE":
      return "bg-orange-500";
    case "OFF_DUTY":
      return "bg-purple-500";
    case "OFFLINE":
      return "bg-gray-500";
    case "ON_BREAK":
    case "BREAK":
      return "bg-yellow-500";
    case "BLOCKED":
    case "SUSPENDED":
      return "bg-rose-500";
    default:
      return "bg-green-500";
  }
}

function normalizeStatus(value) {
  return String(value || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
}

function formatAvailabilityLabel(value) {
  switch (normalizeStatus(value)) {
    case "AVAILABLE":
      return "Available";
    case "UNAVAILABLE":
      return "Unavailable";
    case "OFF_DUTY":
      return "Off-Duty";
    case "OFFLINE":
      return "Offline";
    case "ON_BREAK":
    case "BREAK":
      return "On-Break";
    case "BLOCKED":
    case "SUSPENDED":
      return "Blocked";
    default:
      return String(value || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
}
