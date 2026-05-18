import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Container } from "../../Containers/Container";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-white text-gray-800 p-3 rounded-lg shadow-md border border-gray-200">
        <p className="font-semibold">{item.name}</p>
        <p className="text-sm text-gray-600">
          ${item.value} Earned ({item.percent}%)
        </p>
      </div>
    );
  }
  return null;
};

export function AssignmentTypesChart() {
  const data = [];

  return (
    <Container heading="Assignment Types">
      <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={140}
              dataKey="value"
              labelLine={false}
              label={({ name, percent }) => `${name.split(" ")[0]} (${(percent * 100).toFixed(0)}%)`}
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {!data.length ? <div className="text-sm text-gray-400 text-center mt-2">No data available.</div> : null}
      </div>
    </Container>
  );
}
