"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useState } from "react";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import { formatPrice } from "@/lib/utils";

interface Order {
  total: number;
  created_at: string;
  status: string;
}

interface SalesChartProps {
  orders: Order[];
}

type Period = "7d" | "30d" | "90d";

export function SalesChart({ orders }: SalesChartProps) {
  const [period, setPeriod] = useState<Period>("30d");
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  const dateRange = eachDayOfInterval({
    start: subDays(new Date(), days - 1),
    end: new Date(),
  });

  const data = dateRange.map((date) => {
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

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ value: number; name: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card rounded-xl p-3 text-sm shadow-premium border border-border">
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((p) => (
            <p key={p.name} className="text-muted-foreground">
              {p.name === "revenue" ? "Revenue: " : "Orders: "}
              <span className="text-foreground font-medium">
                {p.name === "revenue" ? formatPrice(p.value) : p.value}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold">Sales Overview</h3>
          <p className="text-sm text-muted-foreground">Revenue trend</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(["7d", "30d", "90d"] as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 text-xs font-medium transition-all ${
                  period === p
                    ? "bg-brand-red text-white"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        {chartType === "area" ? (
          <AreaChart data={data}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E8192C" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#E8192C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              tickLine={false}
              interval={Math.floor(data.length / 6)}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#E8192C"
              strokeWidth={2}
              fill="url(#revenueGradient)"
            />
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="revenue"
              fill="#E8192C"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
