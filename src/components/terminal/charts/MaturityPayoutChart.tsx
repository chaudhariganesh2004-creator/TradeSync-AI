"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatUSD } from "@/lib/utils";

export interface PayoutBarPoint {
  stage: string;
  amount: number;
  color: string;
}

export default function MaturityPayoutChart({
  data,
}: {
  data: PayoutBarPoint[];
}) {
  return (
    <div className="h-[190px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#1E293B"
          />
          <XAxis
            dataKey="stage"
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={{ stroke: "#334155" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fill: "#94A3B8", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#060B16",
              borderColor: "#334155",
              borderRadius: "8px",
              color: "#F8FAFC",
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
            }}
            formatter={(val: number) => [formatUSD(val), "Settlement Value"]}
          />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={46}>
            {data.map((entry) => (
              <Cell key={entry.stage} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
