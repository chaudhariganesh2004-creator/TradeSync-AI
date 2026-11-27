"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LiquiditySeriesPoint } from "@/types/tradesync";

export default function OriginationDemandChart({
  data,
}: {
  data: LiquiditySeriesPoint[];
}) {
  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="origGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22C55E" stopOpacity={0.34} />
              <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#1E293B"
          />
          <XAxis
            dataKey="date"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={{ stroke: "#334155" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${v}M`}
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#060B16",
              borderColor: "#334155",
              borderRadius: "10px",
              color: "#F8FAFC",
              fontSize: "12px",
              fontFamily: "var(--font-mono)",
            }}
            formatter={(val: number, name: string) => [
              `$${val.toFixed(1)}M`,
              name,
            ]}
          />
          <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
          <Area
            type="monotone"
            dataKey="originationM"
            name="Invoice Origination (Dashed)"
            stroke="#38BDF8"
            strokeWidth={2.2}
            strokeDasharray="6 3"
            fillOpacity={1}
            fill="url(#origGrad)"
          />
          <Area
            type="monotone"
            dataKey="secondaryDemandM"
            name="Secondary Market Demand (Solid)"
            stroke="#22C55E"
            strokeWidth={2.6}
            fillOpacity={1}
            fill="url(#demandGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
