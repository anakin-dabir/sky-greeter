import { cn } from "@heroui/react";
import { Skeleton } from "../../Skeleton";

export function UserAnalyticsCard({ label, value, Icon, iconBackgroundClassName = "", loading, price = false }) {
  const val = price ? `$ ${Number(value?.value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}` : value?.value || 0;
  return (
    <div className={cn("flex flex-col gap-2 items-center px-4 py-6 bg-white rounded-xl border border-gray-200")}>
      <div className={cn("p-1.5 rounded-full", iconBackgroundClassName)}>{Icon && <Icon size={24} />}</div>
      <div className="flex flex-col items-center">
        <Skeleton className="min-w-12 text-center" loading={loading}>
          <div className="text-2xl font-bold text-gray-700">{val}</div>
        </Skeleton>
        <div className="text-gray-600">{label}</div>
      </div>
    </div>
  );
}
