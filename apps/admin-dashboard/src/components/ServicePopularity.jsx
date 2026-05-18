import React from "react";
import { Container, EmptyContent, HeroUiSpinner } from "@ui/components";

export function ServicePopularity({ data, loading }) {
  const barColors = ["bg-green-500", "bg-orange-400", "bg-blue-500", "bg-red-500", "bg-purple-500"];
  const isEmpty = !data || data.length === 0;

  return (
    <Container heading="Service Popularity" description="Most requested services breakdown">
      {loading || isEmpty ? (
        <div className="flex flex-col items-center justify-center py-10 text-center h-[250px]">
          {loading ? (
            <HeroUiSpinner />
          ) : (
            <EmptyContent
              headingClassName="text-lg text-gray-600"
              descriptionClassName="text-sm text-gray-500"
              heading="No Service Data"
              description="Service data will appear here once you have activity."
            />
          )}
        </div>
      ) : (
        <div className="flex max-h-[480px] flex-col gap-3 overflow-y-auto pr-1">
          {data.map((item, index) => (
            <div
              key={item.id || index}
              className="flex flex-col gap-1 rounded-xl border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex justify-between items-center gap-3">
                <span className="font-semibold text-gray-700">{item.name}</span>
                <span className="text-gray-500 font-medium whitespace-nowrap">{item.percentage}%</span>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${barColors[index % barColors.length]}`} style={{ width: `${item.percentage}%` }}></div>
              </div>

              <p className="text-xs text-gray-500">{item.bookings} bookings</p>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
