import { ComposedChart, Line, Bar, CartesianGrid, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Container, EmptyContent, HeroUiSpinner, Loader } from "../..";
import { capitalizeFirst } from "../../../utils";

/**
 * @param {{
 *  data: any;
 *  heading: string;
 *  dataKeys: {color: string; key: string}[];
 *  hideCartesianGrid?: boolean;
 *  loading?: boolean;
 * }} param0
 */
export function LineChart({ data, heading, dataKeys, hideCartesianGrid, loading }) {
  const safeData = data && data.length > 0 ? data : DEFAULT_CHART_DATA;

  const hasRealData = safeData.some(item => dataKeys.some(k => item[k.key] > 0));

  return (
    <Container heading={heading} className="w-full">
      <div className="relative h-[300px] w-full">
        {(loading || !hasRealData) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/10 backdrop-blur-[0.5px]">
            <div className="-mt-2">
              {loading ? (
                <HeroUiSpinner size="lg" />
              ) : (
                <EmptyContent
                  headingClassName="text-lg text-gray-600"
                  descriptionClassName="text-sm text-gray-500"
                  heading="No Data yet"
                  description="Data will appear here once you have activity"
                />
              )}
            </div>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={safeData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={!hideCartesianGrid && hasRealData} />
            <XAxis height={15} dataKey="month" interval="preserveStartEnd" className="text-xs lg:text-sm" stroke="#9ca3af" />
            <Tooltip content={<CustomTooltip config={dataKeys} />} />

            {hasRealData && <Tooltip content={<CustomTooltip config={dataKeys} />} />}

            {dataKeys?.map((dataKey, index) => {
              if (dataKey.type === "bar") {
                return (
                  <Bar
                    key={index}
                    yAxisId={dataKey.axisId || "right"}
                    dataKey={dataKey.key}
                    fill={dataKey.color || "#47b0f3"}
                    barSize={20}
                    radius={[4, 4, 0, 0]}
                  />
                );
              }

              return (
                <Line
                  key={index}
                  yAxisId={dataKey.axisId || "left"}
                  type="monotone"
                  dataKey={dataKey.key}
                  stroke={dataKey.color || "#47b0f3"}
                  strokeWidth={3}
                  dot={<CustomizedDot fill={dataKey.color || "#47b0f3"} />}
                  activeDot={{ r: 6 }}
                />
              );
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Container>
  );
}

const CustomTooltip = ({ active, payload, label, config }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white text-gray-800 p-3 rounded-lg shadow-md border border-gray-200">
        <p className="font-semibold mb-2">{label}</p>

        {payload.map((item, idx) => {
          const itemConfig = config?.find(c => c.key === item.name);
          const displayName = itemConfig?.label || capitalizeFirst(item.name);
          const displayValue = itemConfig?.isMoney ? `$${item.value.toLocaleString()}` : item.value;

          return (
            <p key={idx} className="text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-600">{displayName}:</span>
              <span className="font-medium text-gray-900">{displayValue}</span>
            </p>
          );
        })}
      </div>
    );
  }
  return null;
};

const CustomizedDot = props => {
  const { cx, cy, value, fill } = props;

  if (!value || value === 0) {
    return null;
  }

  return <circle cx={cx} cy={cy} r={window.innerWidth < 640 ? 4 : 6} stroke="white" strokeWidth={2} fill={fill} />;
};

const DEFAULT_CHART_DATA = [
  { month: "Jan", avgValue: 0, spent: 0, count: 0 },
  { month: "Feb", avgValue: 0, spent: 0, count: 0 },
  { month: "Mar", avgValue: 0, spent: 0, count: 0 },
  { month: "Apr", avgValue: 0, spent: 0, count: 0 },
  { month: "May", avgValue: 0, spent: 0, count: 0 },
  { month: "Jun", avgValue: 0, spent: 0, count: 0 },
  { month: "Jul", avgValue: 0, spent: 0, count: 0 },
  { month: "Aug", avgValue: 0, spent: 0, count: 0 },
  { month: "Sep", avgValue: 0, spent: 0, count: 0 },
  { month: "Oct", avgValue: 0, spent: 0, count: 0 },
  { month: "Nov", avgValue: 0, spent: 0, count: 0 },
  { month: "Dec", avgValue: 0, spent: 0, count: 0 },
];
