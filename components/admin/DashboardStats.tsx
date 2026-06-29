"use client";

import { motion } from "framer-motion";
import {
  ShoppingBag,
  Package,
  Users,
  DollarSign,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import CountUp from "react-countup";
import { formatPrice } from "@/lib/utils";

interface DashboardStatsProps {
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  totalRevenue: number;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4 },
  }),
};

export function DashboardStats({
  totalOrders,
  totalProducts,
  totalCustomers,
  totalRevenue,
}: DashboardStatsProps) {
  const stats = [
    {
      label: "Total Revenue",
      value: totalRevenue,
      isPrice: true,
      icon: DollarSign,
      trend: 12.5,
      color: "from-brand-red to-rose-500",
      bg: "bg-brand-red/10",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      trend: 8.2,
      color: "from-blue-500 to-cyan-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Active Products",
      value: totalProducts,
      icon: Package,
      trend: 3.1,
      color: "from-purple-500 to-pink-500",
      bg: "bg-purple-500/10",
    },
    {
      label: "Total Customers",
      value: totalCustomers,
      icon: Users,
      trend: 15.8,
      color: "from-green-400 to-emerald-500",
      bg: "bg-green-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          custom={i}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="glass-card rounded-2xl p-5 relative overflow-hidden"
        >
          <div className="flex items-start justify-between mb-4">
            <div
              className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}
            >
              <stat.icon className="w-5 h-5 text-foreground" />
            </div>
            <div
              className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg ${
                stat.trend > 0
                  ? "text-green-500 bg-green-500/10"
                  : "text-red-500 bg-red-500/10"
              }`}
            >
              {stat.trend > 0 ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {Math.abs(stat.trend)}%
            </div>
          </div>

          <div className="text-2xl font-black mb-1">
            {stat.isPrice ? (
              formatPrice(stat.value)
            ) : (
              <CountUp end={stat.value} duration={2} separator="," />
            )}
          </div>
          <p className="text-sm text-muted-foreground">{stat.label}</p>

          {/* Background gradient accent */}
          <div
            className={`absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br ${stat.color} opacity-10 blur-xl`}
          />
        </motion.div>
      ))}
    </div>
  );
}
