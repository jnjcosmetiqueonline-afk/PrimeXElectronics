"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import { formatPrice } from "@/lib/utils";

interface Order {
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
}

interface Product {
  name: string;
  sold_count: number;
  price: number;
  average_rating: number;
}

interface AnalyticsDashboardProps {
  orders: Order[];
  topProducts: Product[];
}

const COLORS = ["#E8192C", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];

export function AnalyticsDashboard({ orders, topProducts }: AnalyticsDashboardProps) {
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const avgOrderValue = orders.length ? totalRevenue / orders.length : 0;

  // Last 30 days data
  const last30Days = eachDayOfInterval({
    start: subDays(new Date(), 29),
    end: new Date(),
  }).map((date) => {
    const dayOrders = orders.filter(
      (o) =>
        startOfDay(new Date(o.created_at)).getTime() ===
        startOfDay(date).getTime()
    );
    return {
      date: format(date, "MMM d"),
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    };
  });

  // Status distribution
  const statusCounts: Record<string, number> = {};
  orders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Revenue", value: formatPrice(totalRevenue) },
          { label: "Total Orders", value: orders.length.toString() },
          { label: "Avg. Order Value", value: formatPrice(avgOrderValue) },
        ].map((stat) => (
          <div key={stat.label} className="glass-card rounded-2xl p-5">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-black mt-1 gradient-text">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="font-bold mb-4">Revenue (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={last30Days}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8192C" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#E8192C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} interval={4} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(value) => [formatPrice(Number(value)), "Revenue"]}
              contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
            />
            <Area type="monotone" dataKey="revenue" stroke="#E8192C" strokeWidth={2} fill="url(#colorRevenue)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold mb-4">Order Status Distribution</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="60%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              {pieData.map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-2 text-sm">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  <span className="capitalize text-muted-foreground">{entry.name}</span>
                  <span className="font-medium ml-auto">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="font-bold mb-4">Top Selling Products</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topProducts.slice(0, 6)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} tickLine={false} width={80} />
              <Tooltip
                formatter={(value) => [value, "Units Sold"]}
                contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px" }}
              />
              <Bar dataKey="sold_count" fill="#E8192C" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
