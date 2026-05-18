import React from "react";
import { MapPin } from "lucide-react";
import { Container, EmptyContent, HeroUiSpinner, Tooltip } from "@ui/components";
import { useCurrency } from "@ui/hooks";

export function AirportLeaderboard({ data, loading }) {
  const { formatCurrency } = useCurrency();
  const dotColors = ["bg-blue-500", "bg-yellow-500", "bg-green-500", "bg-red-500", "bg-gray-500"];

  const isEmpty = !data || data.length === 0;

  return (
    <Container heading="Bookings by Airport" description="Performance breakdown by location">
      {loading || isEmpty ? (
        <div className="flex flex-col items-center justify-center py-10 text-center h-[250px]">
          {loading ? (
            <HeroUiSpinner />
          ) : (
            <EmptyContent
              headingClassName="text-lg text-gray-600"
              descriptionClassName="text-sm text-gray-500"
              heading="No Airport Data"
              description="Airport data will appear here once you have activity."
            />
          )}
        </div>
      ) : (
        data.map((item, index) => (
          <Tooltip key={index} content={item.name} placement="top-start">
            <div
              className="flex items-center justify-between p-3 border border-gray-200
           rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className={`size-3 rounded-full ${dotColors[index % dotColors.length]}`} />
                <span className="font-semibold text-gray-700 flex items-center gap-1">
                  <MapPin size={20} className="text-gray-600" />
                  {item.code}
                </span>
              </div>

              <div className="text-right">
                <p className="font-bold text-gray-700">{item.bookings}</p>
                <p className="text-sm text-gray-500 font-medium">{formatCurrency(item.value)}</p>
              </div>
            </div>
          </Tooltip>
        ))
      )}
    </Container>
  );
}
