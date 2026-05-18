import { Chip, cn, Spinner } from "@heroui/react";
import { CircleAlert, CircleCheckBig, TriangleAlert } from "lucide-react";

const CONFIG = {
  // Booking Statuses
  PENDING: { icon: TriangleAlert, color: "warning" },
  AWAITING_APPROVAL: { icon: TriangleAlert, color: "warning" },

  ACTIVE: { icon: CircleCheckBig, color: "success" },
  CANCELLED: { icon: CircleAlert, color: "danger" },
  COMPLETED: { icon: CircleCheckBig, color: "primary" },
  // Internal Booking Statuses
  AWAITING_ASSIGNMENT: { icon: TriangleAlert, color: "warning" },
  ASSIGNMENT_PROGRESS: { icon: TriangleAlert, color: "warning" },
  CANCELLATION_REQUESTED: { icon: CircleAlert, color: "danger" },
  ADMIN_REJECTED: { icon: CircleAlert, color: "danger" },
  // Dispatch Statuses
  UNASSIGNED: { icon: TriangleAlert, color: "warning" },
  ASSIGNED: { icon: CircleCheckBig, color: "primary" },
  ACCEPTED: { icon: CircleCheckBig, color: "primary" },
  EN_ROUTE: { icon: CircleCheckBig, color: "primary" },
  ON_SITE: { icon: CircleCheckBig, color: "primary" },
  WITH_CLIENT: { icon: CircleCheckBig, color: "primary" },
  ON_THE_WAY: { icon: CircleCheckBig, color: "primary" },
  ON_LOCATION: { icon: CircleCheckBig, color: "primary" },
  IN_PROGRESS: { icon: CircleCheckBig, color: "primary" },
  DONE: { icon: CircleCheckBig, color: "success" },
  NO_SHOW: { icon: CircleAlert, color: "danger" },

  default: { icon: CircleAlert, color: "default" },
};

const PRETTY_MAIN_STATUS = {
  PENDING: "Pending",
  AWAITING_APPROVAL: "Pending",
  ACTIVE: "Active",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",

  AWAITING_ASSIGNMENT: "Awaiting Assignment",
  ASSIGNMENT_PROGRESS: "Awaiting Concierge",
  CANCELLATION_REQUESTED: "Cancellation Requested",
  ADMIN_REJECTED: "Admin Rejected",
  UNASSIGNED: "Unassigned",
  ASSIGNED: "Assigned",
  ACCEPTED: "Accepted",
  EN_ROUTE: "En Route",
  ON_SITE: "On Site",
  WITH_CLIENT: "With Client",
  ON_THE_WAY: "On The Way",
  ON_LOCATION: "On Location",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
  NO_SHOW: "No Show",
};

const COLOR_CLASSES = {
  warning: "bg-yellow-50 text-yellow-600 border-yellow-400",
  success: "bg-green-50 text-green-600 border-green-400",
  danger: "bg-red-50 text-red-600 border-red-400",
  primary: "bg-blue-50 text-blue-600 border-blue-400",
  default: "bg-gray-50 text-gray-600 border-gray-300",
};

export function StatusChip({ status, label, className, loading = false, loadingTitle = "Updating" }) {
  const normalized = typeof status === "string" ? status.toUpperCase() : status;

  const cleanLabel = label || PRETTY_MAIN_STATUS[normalized] || PRETTY_MAIN_STATUS[status] || status;

  const Icon = CONFIG[normalized]?.icon || CONFIG.default.icon;
  const color = CONFIG[normalized]?.color || CONFIG.default.color;

  return (
    <Chip size="lg" variant="bordered" radius="full" className={cn("px-3 py-1 font-medium normal-case", COLOR_CLASSES[color], className)}>
      <div className="flex items-center gap-1">
        <span className="normal-case">{loading ? loadingTitle : cleanLabel}</span>
        {loading ? <Spinner size="sm" color={color} className="ml-1" /> : Icon && <Icon size={16} className="opacity-70" />}
      </div>
    </Chip>
  );
}
