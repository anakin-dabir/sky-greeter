import React, { useMemo, useState, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Modal, Pressable, TextStyle, ViewStyle } from "react-native";
import { Dayjs, dayjs, isBetween } from "@ui/lib/dayjs";
import { AppText } from "./StyledText";
import { DateRange } from "@/types";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

type BaseProps = {
  visible: boolean;
  onClose: () => void;
  minDate?: Date;
};

type SingleModeProps = BaseProps & {
  mode?: "single";
  date?: Date | null;
  onSelect: (date: Date) => void;
};

type RangeModeProps = BaseProps & {
  mode: "range";
  date?: DateRange;
  onSelect: (range: DateRange) => void;
};

type Props = SingleModeProps | RangeModeProps;

export function DatePickerModal(props: Props) {
  const insets = useSafeAreaInsets();
  const { visible, onClose, mode = "single", minDate } = props;

  const [currentMonth, setCurrentMonth] = useState<Dayjs>(dayjs());

  const [internalRange, setInternalRange] = useState<DateRange>({ start: null, end: null });

  useEffect(() => {
    if (visible) {
      if (mode === "single" && (props as SingleModeProps).date) {
        setCurrentMonth(dayjs((props as SingleModeProps).date));
      } else if (mode === "range") {
        const propDate = (props as RangeModeProps).date;
        if (propDate?.start) {
          setCurrentMonth(dayjs(propDate.start));
        }
        setInternalRange(propDate || { start: null, end: null });
      } else {
        setCurrentMonth(dayjs());
      }
    }
  }, [visible, mode, (props as any).date]);

  const handlePrevMonth = () => setCurrentMonth(currentMonth.subtract(1, "month"));
  const handleNextMonth = () => setCurrentMonth(currentMonth.add(1, "month"));

  const calendarGrid = useMemo(() => {
    const startOfMonth = currentMonth.startOf("month");
    const daysInMonth = currentMonth.daysInMonth();
    const startDayOfWeek = startOfMonth.day();

    const grid: (Dayjs | null)[] = [];
    for (let i = 0; i < startDayOfWeek; i++) grid.push(null);
    for (let i = 1; i <= daysInMonth; i++) {
      grid.push(currentMonth.date(i));
    }
    return grid;
  }, [currentMonth]);

  const handleDayPress = (pressedDay: Dayjs) => {
    const jsDate = pressedDay.toDate();

    if (mode === "single") {
      (props as SingleModeProps).onSelect(jsDate);
      onClose();
    } else {
      const currentStart = internalRange.start ? dayjs(internalRange.start) : null;
      const currentEnd = internalRange.end ? dayjs(internalRange.end) : null;

      let newRange: DateRange = { start: null, end: null };

      if ((!currentStart && !currentEnd) || (currentStart && currentEnd)) {
        newRange = { start: jsDate, end: null };
      } else if (currentStart && !currentEnd) {
        if (pressedDay.isBefore(currentStart, "day")) {
          newRange = { start: jsDate, end: null };
        } else {
          newRange = { start: currentStart.toDate(), end: jsDate };
        }
      }

      setInternalRange(newRange);

      if (newRange.start && newRange.end) {
        (props as RangeModeProps).onSelect(newRange);
        onClose();
      }
    }
  };

  const getDayStatus = (day: Dayjs) => {
    const today = dayjs();
    const isToday = day.isSame(today, "day");
    const isDisabled = minDate ? day.isBefore(dayjs(minDate), "day") : false;

    let isSelected = false;
    let isRangeStart = false;
    let isRangeEnd = false;
    let isInRange = false;

    if (mode === "single") {
      const selected = (props as SingleModeProps).date;
      if (selected) isSelected = day.isSame(dayjs(selected), "day");
    } else {
      const start = internalRange.start ? dayjs(internalRange.start) : null;
      const end = internalRange.end ? dayjs(internalRange.end) : null;

      if (start) {
        isRangeStart = day.isSame(start, "day");

        if (end) {
          isRangeEnd = day.isSame(end, "day");
          isInRange = day.isAfter(start, "day") && day.isBefore(end, "day");
        } else {
          isSelected = isRangeStart;
        }
      }
    }

    return { isToday, isDisabled, isSelected, isRangeStart, isRangeEnd, isInRange };
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={[styles.overlay, { paddingTop: insets.top, paddingBottom: insets.bottom }]} onPress={onClose}>
        <Pressable style={styles.card} onPress={e => e.stopPropagation()}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.arrowButton}>
              <AppText style={styles.arrowText}>‹</AppText>
            </TouchableOpacity>
            <AppText style={styles.headerText}>{currentMonth.format("MMMM YYYY")}</AppText>
            <TouchableOpacity onPress={handleNextMonth} style={styles.arrowButton}>
              <AppText style={styles.arrowText}>›</AppText>
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {WEEK_DAYS.map((d, i) => (
              <AppText key={i} style={styles.weekDay}>
                {d}
              </AppText>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {calendarGrid.map((date, idx) => {
              if (!date) return <View key={`empty-${idx}`} style={styles.dayCell} />;

              const status = getDayStatus(date);

              const containerStyles: ViewStyle[] = [styles.dayCell];
              if (status.isSelected) containerStyles.push(styles.selectedDay);
              if (status.isRangeStart && !status.isSelected) containerStyles.push(styles.rangeStart);
              if (status.isRangeEnd) containerStyles.push(styles.rangeEnd);
              if (status.isInRange) containerStyles.push(styles.inRangeDay);
              if (status.isDisabled) containerStyles.push(styles.disabledDay);

              const textStyles: TextStyle[] = [styles.dayText];
              const isHighlighted = status.isSelected || status.isRangeStart || status.isRangeEnd;

              if (isHighlighted) textStyles.push(styles.selectedText);
              if (status.isInRange) textStyles.push(styles.inRangeText);
              if (status.isDisabled) textStyles.push(styles.disabledText);
              if (!isHighlighted && status.isToday) textStyles.push(styles.todayText);

              return (
                <TouchableOpacity
                  key={date.toString()}
                  style={containerStyles}
                  onPress={() => handleDayPress(date)}
                  disabled={status.isDisabled}
                  activeOpacity={0.7}
                >
                  <AppText style={textStyles}>{date.date()}</AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 24,
    padding: 20,
    width: 340,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  headerText: { fontSize: 16, fontWeight: "700", color: "#0F172A" },
  arrowButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  arrowText: { fontSize: 18, color: "#334155", marginTop: -2 },
  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: "center",
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
    borderRadius: 8,
  },
  dayText: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },
  todayText: {
    color: "#0EA5E9",
    fontWeight: "700",
  },
  selectedDay: {
    backgroundColor: "#0F172A",
    borderRadius: 8,
  },
  rangeStart: {
    backgroundColor: "#0F172A",
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
    marginRight: -1,
  },
  rangeEnd: {
    backgroundColor: "#0F172A",
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    marginLeft: -1,
  },
  inRangeDay: {
    backgroundColor: "#E2E8F0",
    borderRadius: 0,
    width: `${100 / 7 + 0.5}%`,
    marginHorizontal: -1,
  },
  selectedText: {
    color: "white",
    fontWeight: "700",
  },
  inRangeText: {
    color: "#0F172A",
  },
  disabledDay: { opacity: 0.5 },
  disabledText: { color: "#94A3B8" },
});
