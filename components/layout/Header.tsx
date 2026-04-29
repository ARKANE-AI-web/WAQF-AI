"use client";
import { signOut } from "next-auth/react";
import * as Avatar from "@radix-ui/react-avatar";
export default function Header(){return <header className="flex h-16 items-center justify-between border-b bg-white px-6"><p className="font-semibold">لوحة التحكم</p><div className="flex items-center gap-3"><Avatar.Root className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-emerald-100"><Avatar.Fallback className="text-xs">WD</Avatar.Fallback></Avatar.Root><button onClick={()=>signOut({callbackUrl:"/login"})} className="rounded bg-zinc-900 px-3 py-2 text-sm text-white">خروج</button></div></header>}
