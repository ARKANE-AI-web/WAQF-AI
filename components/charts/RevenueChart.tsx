"use client";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
export default function RevenueChart({ data }: { data: { month: string; amount: number }[] }) { return <div className="h-72 w-full"><ResponsiveContainer><AreaChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis/><Tooltip/><Area type="monotone" dataKey="amount" stroke="#059669" fill="#a7f3d0"/></AreaChart></ResponsiveContainer></div>; }
