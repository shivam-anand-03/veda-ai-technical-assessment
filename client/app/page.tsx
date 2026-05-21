"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Calendar, Trash2, ArrowRight, BookOpen, Loader2, ArrowLeft, LayoutGrid, Bell, ChevronDown, Filter, MoreVertical, FileText } from "lucide-react";
import { useGetAssignmentsQuery, useDeleteAssignmentMutation } from "@/data-access/assignment.api";
import { useResponseHandler } from "@/hooks/use-response-handler";
import { DashboardLayout } from "@/components/global/dashboard-layout";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import notAvailableImg from "@/assets/not-avialable.png";

export default function Dashboard() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: response, isLoading } = useGetAssignmentsQuery(searchTerm);
  const [deleteAssignment] = useDeleteAssignmentMutation();
  const { handleApiResponse } = useResponseHandler();

  const assignments = response?.data || [];

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm("Are you sure you want to delete this assignment?")) {
      await handleApiResponse(
        () => deleteAssignment(id).unwrap(),
        {
          successMessage: "Assignment deleted successfully",
          errorMessage: "Failed to delete assignment",
        }
      );
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200 font-bold text-[10px] rounded-md">Pending</Badge>;
      case "PROCESSING":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 font-bold text-[10px] rounded-md flex items-center gap-1.5 animate-pulse">
            <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
            Generating AI...
          </Badge>
        );
      case "COMPLETED":
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 font-bold text-[10px] rounded-md">Completed</Badge>;
      case "FAILED":
        return <Badge className="bg-rose-100 text-rose-800 border-rose-200 font-bold text-[10px] rounded-md">Failed</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-800 font-bold text-[10px] rounded-md">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      {/* Top Header Pill Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-600 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold">
            <LayoutGrid className="h-4.5 w-4.5" />
            <span>Assignment</span>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="relative cursor-pointer text-slate-400 hover:text-slate-600 transition-colors">
            <Bell className="h-5.5 w-5.5" />
            <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-red-500 border border-white animate-bounce" />
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div className="flex items-center gap-3 cursor-pointer group">
            <Avatar className="h-9 w-9 ring-2 ring-slate-100 shrink-0 transition-transform duration-200 group-hover:scale-105">
              <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="John Doe" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors">John Doe</span>
              <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Title Section */}
      <div className="flex items-start gap-3 mb-6 px-1">
        <div className="h-3.5 w-3.5 rounded-full bg-emerald-500 mt-2.5 shrink-0 shadow-sm shadow-emerald-500/20" />
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight font-lexend leading-none">
            Assignments
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">
            Manage and create assignments for your classes.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm mb-6">
        <div className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 cursor-pointer transition-colors shadow-sm">
          <Filter className="h-4 w-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-700">Filter By</span>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search Assignment"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-xs text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Main Content Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-3xl h-[180px] p-6 space-y-4 animate-pulse shadow-sm">
              <div className="h-6 w-3/4 bg-slate-100 rounded-lg" />
              <div className="h-4 w-1/4 bg-slate-100 rounded-lg" />
              <div className="h-8 w-full bg-slate-100 rounded-lg mt-auto" />
            </div>
          ))}
        </div>
      ) : assignments.length === 0 ? (
        // Custom Image Empty State matching user request
        <div className="flex flex-col items-center justify-center py-16 px-6 text-center max-w-xl mx-auto mt-12 bg-transparent">
          <div className="relative mb-6 flex items-center justify-center">
            <img
              src={notAvailableImg.src}
              alt="No assignments available"
              className="w-48 h-auto object-contain"
            />
          </div>
          
          <h3 className="text-2xl font-black text-slate-800 mb-3 tracking-tight font-lexend">
            No assignments yet
          </h3>
          <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed font-medium">
            Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
          </p>
          
          <Link href="/create">
            <button className="flex items-center justify-center gap-2 py-3 px-8 bg-neutral-900 text-white rounded-full font-bold text-xs shadow-md shadow-neutral-950/10 hover:bg-neutral-800 active:scale-95 transition-all duration-150">
              <Plus className="h-4.5 w-4.5 text-white stroke-[3]" />
              Create Your First Assignment
            </button>
          </Link>
        </div>
      ) : (
        // Grid of Cards matching screenshot 2
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((assignment: any) => {
            const assignedDate = new Date(assignment.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }).replace(/\//g, "-");

            const dueDate = new Date(assignment.dueDate).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }).replace(/\//g, "-");

            const isClickable = assignment.status === "COMPLETED";

            return (
              <div
                key={assignment.id}
                onClick={() => {
                  if (isClickable) router.push(`/assignments/${assignment.id}`);
                }}
                className={cn(
                  "relative bg-white border border-slate-200 shadow-sm hover:shadow-md rounded-3xl p-6 flex flex-col justify-between transition-all duration-200 min-h-[160px]",
                  isClickable ? "cursor-pointer" : ""
                )}
              >
                {/* Card Title & Kebab Menu */}
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2 flex-1">
                    <h2 className="text-[19px] font-black text-slate-800 leading-tight tracking-tight font-lexend pr-2">
                      {assignment.title}
                    </h2>
                    {/* Status Badge */}
                    <div>{getStatusBadge(assignment.status)}</div>
                  </div>
                  
                  {/* Floating actions menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <button className="h-8 w-8 rounded-full border border-slate-100 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors shadow-sm">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-white border border-slate-200 rounded-xl p-1 shadow-md w-40">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/assignments/${assignment.id}`);
                        }}
                        disabled={!isClickable}
                        className="text-xs font-bold text-slate-700 py-2 px-3 rounded-lg hover:bg-slate-50 cursor-pointer focus:bg-slate-50"
                      >
                        View Assignment
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => handleDelete(assignment.id, e)}
                        className="text-xs font-bold text-red-600 py-2 px-3 rounded-lg hover:bg-red-50 cursor-pointer focus:bg-red-50"
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Bottom Row: Assigned Date / Due Date */}
                <div className="flex justify-between items-end border-t border-slate-100 pt-4 mt-6 text-xs text-slate-500 font-medium">
                  <div>
                    <span>Assigned on : </span>
                    <span className="font-semibold text-slate-600">{assignedDate}</span>
                  </div>
                  <div>
                    <span>Due : </span>
                    <span className="font-extrabold text-slate-800">{dueDate}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}