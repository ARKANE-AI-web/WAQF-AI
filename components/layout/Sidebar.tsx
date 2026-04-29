"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Landmark, BarChart3, Sparkles } from "lucide-react";
const items=[{href:"/",label:"الرئيسية",icon:LayoutDashboard},{href:"/waqfs",label:"الأوقاف",icon:Landmark},{href:"/reports",label:"التقارير",icon:BarChart3},{href:"/ai-suggestion",label:"اقتراح ذكي",icon:Sparkles}];
export default function Sidebar(){const p=usePathname();return <aside className="w-64 border-r bg-white p-4"><h2 className="mb-6 text-xl font-bold text-emerald-700">وقف رقمي</h2><nav className="space-y-2">{items.map(({href,label,icon:Icon})=><Link key={href} href={href} className={`flex items-center gap-2 rounded-lg px-3 py-2 ${p===href?"bg-emerald-100 text-emerald-700":"hover:bg-zinc-100"}`}><Icon size={18}/>{label}</Link>)}</nav></aside>}
