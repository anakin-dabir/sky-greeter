// @ts-nocheck
import React, { useMemo } from "react";
import { View, StyleSheet, processColor, ActivityIndicator, Text } from "react-native";
import { LineChart as CustomLineChart, yAxis as yAxisType } from "react-native-charts-wrapper";
import { AppText } from "@/components/StyledText";
const DEFAULT_DATA = Array.from({ length: 6 }).map((_, i) => ({
  month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"][i],
  value: 0,
}));

interface DataKey {
  key: string;
  color: string;
  label: string;
  isMoney?: boolean;
}

interface Props {
  data: any[];
  heading: string;
  dataKeys: DataKey[];
  loading?: boolean;
  hideCartesianGrid?: boolean;
}

export function LineChart({ data, heading, dataKeys, loading, hideCartesianGrid = false }: Props) {
  const safeData = data && data.length > 0 ? data : DEFAULT_DATA;
  const hasRealData = data && data.length > 0 && data.some(item => dataKeys.some(k => item[k.key] > 0));

  const chartData = useMemo(() => {
    const dataSets = dataKeys.map(config => {
      return {
        values: safeData.map(d => ({ y: d[config.key] || 0 })),
        label: config.label,
        config: {
          color: processColor(config.color),
          drawCircles: true,
          circleColor: processColor(config.color),
          circleRadius: 4,
          drawValues: false,
          lineWidth: 2.5,
          mode: "CUBIC_BEZIER",
          drawFilled: true,
          fillGradient: {
            colors: [processColor(config.color), processColor("#ffffff")],
            positions: [0, 1],
            orientation: "TOP_BOTTOM",
          },
          fillAlpha: 50,
          highlightColor: processColor("#0F172A"),
        },
      };
    });

    return { dataSets };
  }, [safeData, dataKeys]);

  const xAxis = useMemo(() => {
    return {
      valueFormatter: safeData.map(d => d.month),
      position: "BOTTOM",
      granularityEnabled: true,
      granularity: 1,
      labelCount: 6,
      textColor: processColor("#94A3B8"),
      textSize: 12,
      fontFamily: "DMSans-Regular",
      drawGridLines: true,
      gridColor: processColor("#94A3B830"),
      gridDashedLine: {
        lineLength: 15,
        spaceLength: 10,
      },
    };
  }, [safeData]);

  const yAxis: yAxisType = {
    left: {
      enabled: true,
      drawLabels: false,
      fontFamily: "DMSans-Regular",
      drawGridLines: true,
      axisLineColor: processColor("#94A3B850"),
      gridColor: processColor("#94A3B840"),
      gridDashedLine: {
        lineLength: 15,
        spaceLength: 10,
      },
    },
    right: {
      enabled: false,
    },
  };

  return (
    <View style={styles.wrapper}>
      <AppText style={styles.heading}>{heading}</AppText>

      <View style={styles.container}>
        {(loading || !hasRealData) && (
          <View style={styles.overlay}>
            {loading ? (
              <ActivityIndicator size="large" color="#001C34" />
            ) : (
              <View style={{ alignItems: "center" }}>
                <AppText style={styles.emptyTitle}>No Data yet</AppText>
                <AppText style={styles.emptyDesc}>Activity will appear here</AppText>
              </View>
            )}
          </View>
        )}

        <CustomLineChart
          style={styles.chart}
          data={chartData}
          xAxis={xAxis}
          yAxis={yAxis}
          animation={{ durationX: 1000, easingX: "EaseInOutQuart" }}
          marker={{
            enabled: true,
            markerColor: processColor("#0F172A"),
            textColor: processColor("white"),
            markerFontSize: 14,
          }}
          legend={{
            enabled: true,
            textSize: 12,
            form: "CIRCLE",
            horizontalAlignment: "CENTER",
            textColor: processColor("#334155"),
            fontFamily: "DMSans-Regular",
          }}
          chartDescription={{ text: "" }}
          touchEnabled={true}
          dragEnabled={true}
          scaleEnabled={false}
          scaleXEnabled={true}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "white",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 320,
    gap: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  container: {
    flex: 1,
    position: "relative",
  },
  chart: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.8)",
    zIndex: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748B",
  },
  emptyDesc: {
    fontSize: 13,
    color: "#94A3B8",
  },
});
