import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, MapPin, Activity } from "lucide-react";

const scanData = [
  { date: "Apr 22", scans: 342 },
  { date: "Apr 23", scans: 456 },
  { date: "Apr 24", scans: 389 },
  { date: "Apr 25", scans: 512 },
  { date: "Apr 26", scans: 478 },
  { date: "Apr 27", scans: 621 },
  { date: "Apr 28", scans: 589 },
];

const regionData = [
  { name: "West Africa", value: 45, color: "#6366F1" },
  { name: "East Africa", value: 28, color: "#10B981" },
  { name: "SE Asia", value: 18, color: "#F59E0B" },
  { name: "South America", value: 9, color: "#8B5CF6" },
];

const topProducts = [
  { name: "Amoxicillin 500mg", scans: 1247 },
  { name: "Ibuprofen 400mg", scans: 989 },
  { name: "Paracetamol 650mg", scans: 756 },
  { name: "Aspirin 100mg", scans: 534 },
  { name: "Metformin 500mg", scans: 423 },
];

export function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-[#18181B] dark:text-[#F4F4F5] mb-2">Analytics & Insights</h2>
        <p className="text-[#71717A] dark:text-[#A1A1AA]">
          Real-time verification data and supply chain intelligence
        </p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scan Trends */}
        <ChartCard
          title="Verification Trends"
          subtitle="Last 7 days"
          icon={<TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
        >
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={scanData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#71717A", fontSize: 12 }}
                axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
              />
              <YAxis
                tick={{ fill: "#71717A", fontSize: 12 }}
                axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255,255,255,0.9)",
                  border: "1px solid rgba(0,0,0,0.1)",
                  borderRadius: "8px",
                  backdropFilter: "blur(12px)",
                }}
              />
              <Line
                type="monotone"
                dataKey="scans"
                stroke="#6366F1"
                strokeWidth={3}
                dot={{ fill: "#6366F1", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Regional Distribution */}
        <ChartCard
          title="Regional Distribution"
          subtitle="Scan locations"
          icon={<MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
        >
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={regionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {regionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(0,0,0,0.1)",
                    borderRadius: "8px",
                    backdropFilter: "blur(12px)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute right-8 space-y-2">
              {regionData.map((region, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: region.color }}
                  ></div>
                  <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {region.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Top Products */}
      <ChartCard
        title="Top Products by Verification"
        subtitle="Most scanned medications"
        icon={<Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
      >
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topProducts} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
            <XAxis
              type="number"
              tick={{ fill: "#71717A", fontSize: 12 }}
              axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "#71717A", fontSize: 12 }}
              axisLine={{ stroke: "rgba(0,0,0,0.1)" }}
              width={150}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255,255,255,0.9)",
                border: "1px solid rgba(0,0,0,0.1)",
                borderRadius: "8px",
                backdropFilter: "blur(12px)",
              }}
            />
            <Bar dataKey="scans" fill="#6366F1" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

interface ChartCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function ChartCard({ title, subtitle, icon, children }: ChartCardProps) {
  return (
    <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-black/5 dark:border-white/10">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {icon}
            <h3 className="text-[#18181B] dark:text-[#F4F4F5]">{title}</h3>
          </div>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
