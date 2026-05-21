"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, FileText, Award, Plus, Wrench, FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import logoImg from "@/assets/logo.png";

interface SidebarProps {
  className?: string;
}

export const Sidebar = ({ className }: SidebarProps) => {
  const pathname = usePathname();

  const menuItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "My Groups", href: "#", icon: Users },
    { name: "Assignments", href: "/", icon: FileText },
    { name: "AI Teacher's Toolkit", href: "#", icon: Wrench },
    { name: "My Library", href: "#", icon: FolderKanban },
  ];

  return (
    <div
      className={cn(
        "flex h-screen w-66 flex-col border-r border-slate-200 bg-white text-slate-800 shrink-0",
        className
      )}
    >
      {/* Brand Logo */}
      <div className="flex h-20 items-center px-6 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src={logoImg.src}
            alt="VedaAI Logo"
            className="h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
      </div>

      {/* Action Button */}
      <div className="px-4 pt-6 pb-2">
        <Link href="/create">
          <button className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-neutral-900 text-white rounded-full font-bold text-sm border-2 border-orange-500 shadow-lg shadow-orange-500/10 hover:bg-neutral-800 transition-all duration-200">
            <Plus className="h-4 w-4 text-orange-400 stroke-[3]" />
            Create Assignment
          </button>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 px-4 py-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href && (item.name === "Assignments" || item.name === "Home");
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-150 group",
                isActive
                  ? "bg-slate-100 text-slate-900 font-bold"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 transition-transform duration-150 group-hover:scale-105",
                  isActive ? "text-slate-800" : "text-slate-400 group-hover:text-slate-600"
                )}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Profile / Delhi Public School Card */}
      <div className="p-4 space-y-3.5 border-t border-slate-100">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
          <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm shrink-0">
            <AvatarImage
              src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=256&h=256&q=80"
              alt="School avatar"
            />
            <AvatarFallback className="bg-orange-100 text-orange-700 font-bold text-xs">DPS</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold text-slate-800 truncate">Delhi Public School</p>
            <p className="text-[10px] text-slate-400 font-semibold truncate">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </div>
  );
};
