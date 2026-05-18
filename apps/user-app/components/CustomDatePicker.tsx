import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal, Pressable } from "react-native";
import { AppText } from "./StyledText";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

type Props = {
  visible: boolean;
  onSelect: (date: Date) => void;
  onClose: () => void;
  selectedDate?: Date | null;
};

export default function CustomDatePicker({ visible, onSelect, onClose, selectedDate }: Props) {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());

  const monthLabel = useMemo(
    () =>
      new Date(currentYear, currentMonth).toLocaleString("en-US", {
        month: "long",
        year: "numeric",
      }),
    [currentMonth, currentYear]
  );

  const daysInMonth = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDay.getDay(); i++) cells.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
      cells.push(new Date(currentYear, currentMonth, d));
    }
    return cells;
  }, [currentMonth, currentYear]);

  const isSameDate = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const goPrev = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else setCurrentMonth(m => m - 1);
  };

  const goNext = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else setCurrentMonth(m => m + 1);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        {/* prevent closing when tapping inside the card */}
        <Pressable style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={goPrev} style={styles.arrowButton}>
              <AppText style={styles.arrowText}>‹</AppText>
            </TouchableOpacity>
            <AppText style={styles.headerText}>{monthLabel}</AppText>
            <TouchableOpacity onPress={goNext} style={styles.arrowButton}>
              <AppText style={styles.arrowText}>›</AppText>
            </TouchableOpacity>
          </View>

          {/* Weekdays */}
          <View style={styles.weekRow}>
            {DAYS.map((d, i) => (
              <AppText key={`${d}-${i}`} style={styles.weekDay}>
                {d}
              </AppText>
            ))}
          </View>

          {/* Days */}
          <View style={styles.daysGrid}>
            {daysInMonth.map((date, idx) => {
              if (!date) return <View key={`empty-${idx}`} style={styles.dayCell} />;

              const isPast = date.getTime() < startOfToday.getTime();
              const selected = selectedDate ? isSameDate(date, selectedDate) : false;

              return (
                <TouchableOpacity
                  key={date.toISOString()}
                  style={[styles.dayCell, selected && styles.selectedDay, isPast && styles.disabledDay]}
                  disabled={isPast}
                  onPress={() => {
                    onSelect(date);
                    onClose();
                  }}
                >
                  <AppText style={[styles.dayText, selected && styles.selectedText, isPast && styles.disabledText]}>{date.getDate()}</AppText>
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
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    paddingTop: 15,
    paddingHorizontal: 10,
    paddingBottom: 8, // 🔧 reduced from 15 to tighten bottom spacing
    width: 320,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 2, // tighter spacing
  },
  headerText: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  arrowButton: {
    backgroundColor: "#F8FAFC",
    width: 36,
    height: 36,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { fontSize: 20, color: "#0F172A" },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  weekDay: {
    flex: 1,
    textAlign: "center",
    color: "#60A5FA",
    fontSize: 13,
    fontWeight: "700",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 42, // 🔧 exact height instead of aspectRatio
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
  },
  dayText: {
    fontSize: 15,
    color: "#0F172A",
    textAlign: "center",
    lineHeight: 20, // ensures vertical alignment consistency
  },
  selectedDay: {
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    height: 40, // slightly smaller to visually center with lineHeight
    width: 42,
  },
  selectedText: {
    color: "#FFFFFF",
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 22, // 🔧 fine-tuned to match Figma vertical centering
  },
  disabledDay: { opacity: 0.4 },
  disabledText: { color: "#94A3B8" },
});
