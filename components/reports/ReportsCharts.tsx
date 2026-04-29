"use client";

import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

type RevenuePoint = { month: string; revenue: number };
type WaqfTypePoint = { name: string; value: number; color: string };

export default function ReportsCharts({
  revenueData,
  waqfTypeData,
}: {
  revenueData: RevenuePoint[];
  waqfTypeData: WaqfTypePoint[];
}) {
  return (
    <section className="grid gap-4 xl:grid-cols-3">
      <Card className="xl:col-span-2">
        <CardTitle>اتجاه العوائد الشهرية</CardTitle>
        <CardDescription className="mb-4">إجمالي العائدات خلال آخر 12 شهر</CardDescription>
        <div className="h-80 w-full min-w-0">
          <ResponsiveContainer>
            <AreaChart data={revenueData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#CBA052" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#CBA052" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#e5ddcd" />
              <XAxis dataKey="month" tick={{ fill: "#2A4A3B", fontSize: 12 }} />
              <YAxis tick={{ fill: "#2A4A3B", fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#2A4A3B" fill="url(#revenueGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <CardTitle>توزيع أنواع الأوقاف</CardTitle>
        <CardDescription className="mb-4">نسبة كل نوع من إجمالي الأوقاف</CardDescription>
        <div className="h-80 w-full min-w-0">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={waqfTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} innerRadius={50}>
                {waqfTypeData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2 text-sm">
          {waqfTypeData.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}
              </div>
              <span className="font-semibold text-text">{item.value}%</span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}