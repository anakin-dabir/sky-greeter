import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import dayjs from "../../lib/dayjs";

const Calendar = ({ selectedDate, onSelectDate, disablePast = true }) => {
  const today = dayjs();
  const [currentDate, setCurrentDate] = useState(selectedDate ? dayjs(selectedDate) : today);

  const startDay = currentDate.startOf("month").day();
  const daysInMonth = currentDate.daysInMonth();

  const days = [];
  for (let i = 0; i < startDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const prevMonth = () => {
    const prev = currentDate.subtract(1, "month");
    if (!disablePast || prev.isAfter(today.startOf("month")) || prev.isSame(today.startOf("month"))) {
      setCurrentDate(prev);
    }
  };
  const nextMonth = () => setCurrentDate(currentDate.add(1, "month"));

  return (
    <div className="rounded-2xl shadow-lg p-4 bg-white w-full max-w-xs">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <button onClick={prevMonth} className="rounded-lg p-1 bg-white-background">
          <ChevronLeft className="w-4 h-4 text-paragraph"/>
        </button>
        <h2 className="text-sm text-black-main font-semibold whitespace-nowrap">
          {currentDate.format("MMMM, YYYY")}
        </h2>
        <button onClick={nextMonth} className="rounded-lg p-1 bg-white-background">
          <ChevronRight className="w-4 h-4 text-paragraph" />
        </button>
      </div>

      {/* Week headers */}
      <div className="grid grid-cols-7 text-sm text-center font-medium text-primary">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, index) => (
          <div key={`${d}-${index}`}>{d}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 text-xs text-center gap-y-2 mt-2">
        {days.map((day, i) => {
          const key = day ? `${currentDate.format("YYYY-MM")}-${day}` : `empty-${i}`;
          if (!day) return <div key={key}></div>;

          const date = currentDate.date(day);
          const isSelected = (selectedDate ? dayjs(selectedDate) : today).isSame(date, "day");
          const isToday = date.isSame(today, "day");
          const isPast = disablePast && date.isBefore(today, "day");

          return (
            <div
              key={key}
              onClick={() => !isPast && onSelectDate(date.toDate())}
              className={`
                flex flex-col items-center justify-center h-6 w-6 mx-auto rounded-lg
                ${isPast ? "text-gray-400 cursor-not-allowed" : "cursor-pointer hover:bg-gray-200 hover:text-black"}
                ${isSelected ? "bg-secondary text-white" : ""}
                ${!isSelected && isToday ? "border border-secondary" : ""}
              `}
            >
              {day}
              {isSelected && <span className="w-1 h-1 bg-white rounded-full"></span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
