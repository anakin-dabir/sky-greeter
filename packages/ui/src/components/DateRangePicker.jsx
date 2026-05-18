import { Popover, PopoverTrigger, PopoverContent, RangeCalendar, Button } from "@heroui/react";
import { parseDate } from "@internationalized/date";
import { Calendar } from "lucide-react";
import { useState } from "react";
import dayjs from "../lib/dayjs";

/**
 * @param {object} props
 * @param {{start: Date | dayjs.Dayjs | string, end: Date | dayjs.Dayjs | string}} props.selectedDate
 * @param {any} props.selectedDateSet
 * @param {string} [props.className]
 */
export function DateRangePicker({ selectedDate, selectedDateSet, className = "" }) {
  const [open, openSet] = useState(false);
  const hasRange = Boolean(selectedDate?.start && selectedDate?.end);
  const calendarValue = hasRange
    ? {
        start: parseDate(selectedDate.start),
        end: parseDate(selectedDate.end),
      }
    : undefined;

  return (
    <Popover placement="bottom-start" offset={8} isOpen={open} onOpenChange={openSet}>
      <PopoverTrigger>
        <Button
          startContent={<Calendar size={20} className="shrink-0" />}
          variant="bordered"
          className={[
            className,
            "w-full",
            "data-[pressed=true]:!scale-100",
            "aria-[expanded=true]:!scale-100 aria-[expanded=true]:!ring-2 aria-[expanded=true]:!ring-primary",
            "data-[hover=true]:!bg-default-200",
            "border-none ring ring-default-200 bg-default-100 rounded-xl",
            "text-sm h-12",
          ]}
          onPress={() => openSet(true)}
        >
          <div className="pt-[1px]">
            {selectedDate.start && selectedDate.end
              ? `${dayjs(selectedDate.start).format("DD MMM YY")} - ${dayjs(selectedDate.end).format("DD MMM YY")}`
              : "Select Date Range"}
          </div>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="p-0">
        <RangeCalendar
          aria-label="Date range"
          classNames={{
            base: "bg-white",
            header: "!px-8 !gap-1 !w-40",
            gridHeaderCell: "font-bold text-default-400",
            gridHeader: "shadow-none border-b-1 border-default-200",
            cell: "*:data-[disabled=true]:text-default-400",
            cellButton: [
              "cursor-pointer",
              "data-[today=true]:bg-default-100 data-[selected=true]:data-[today=true]:bg-transparent data-[selected=true]:bg-transparent rounded-small",
              "data-[range-start=true]:before:rounded-l-small",
              "data-[selection-start=true]:before:rounded-l-small",
              "data-[range-end=true]:before:rounded-r-small",
              "data-[selection-end=true]:before:rounded-r-small",
              "data-[selected=true]:data-[selection-start=true]:data-[range-selection=true]:rounded-small",
              "data-[selected=true]:data-[selection-end=true]:data-[range-selection=true]:rounded-small",
            ],
          }}
          showMonthAndYearPickers
          visibleMonths={1}
          value={calendarValue}
          onChange={value => {
            if (value.start && value.end) {
              selectedDateSet({
                start: value.start?.toString(),
                end: value.end?.toString(),
              });

              openSet(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
