import { cn } from "@heroui/react";
import { ShowChildren, Skeleton } from ".";

export function RowWithHeadingAndValue({ heading = "", boldHeading = false, value, loading }) {
  return (
    <ShowChildren ef={!loading && value}>
      <div className="flex flex-wrap items-center gap-2 justify-between flex-1">
        <div className={cn("text-gray-600", boldHeading && "text-gray-700 font-bold")}>{heading}:</div>
        <Skeleton loading={loading} className="min-w-20 ml-auto text-right">
          <div className="text-gray-700 font-semibold">{value}</div>
        </Skeleton>
      </div>
    </ShowChildren>
  );
}
