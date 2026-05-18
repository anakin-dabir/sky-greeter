import { DatePicker } from "@heroui/react";
import { parseAbsoluteToLocal } from "@internationalized/date";
import { I18nextProvider } from "react-i18next";

export function DateTimePicker({ value, onChange, label, className = "", ...props }) {
  const dateValue = value ? parseAbsoluteToLocal(value) : null;

  const handleChange = newDate => {
    if (!newDate) {
      onChange(null);
      return;
    }
    onChange(newDate.toDate().toISOString());
  };

  return (
    <I18nextProvider locale="en-CA">
      <DatePicker
        granularity="minute"
        hideTimeZone
        showMonthAndYearPickers
        value={dateValue}
        onChange={handleChange}
        label={label}
        labelPlacement="outside"
        calendarProps={{
          classNames: {
            base: "bg-white",
            header: "!px-8 !gap-1 !w-40",
            gridHeaderCell: "font-bold text-default-400",
            gridHeader: "shadow-none border-b-1 border-default-200",
            cell: "*:data-[disabled=true]:text-default-400",
            cellButton: [
              "cursor-pointer",
              "data-[range-start=true]:before:rounded-l-small",
              "data-[selection-start=true]:before:rounded-l-small",
              "data-[range-end=true]:before:rounded-r-small",
              "data-[selection-end=true]:before:rounded-r-small",
            ],
          },
        }}
        classNames={{
          base: ["w-full", className],
          label: "text-gray-600 text-[15px] font-medium group-data-[focus-within=true]:text-primary",

          inputWrapper: [
            "bg-default-100",
            "data-[hover=true]:bg-default-200",
            "group-data-[focus=true]:bg-default-100",
            "rounded-xl",
            "h-12",
            "border-none",
            "ring-1 ring-default-200",
            "focus-within:!ring-2 focus-within:!ring-primary",
            "px-3",
          ],

          segment: "text-sm font-normal text-default-600 data-[placeholder=true]:text-default-500",
        }}
        {...props}
      />
    </I18nextProvider>
  );
}
