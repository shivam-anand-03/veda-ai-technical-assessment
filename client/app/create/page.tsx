"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Upload, Calendar, Plus, Minus, X, Mic, AlertCircle, LayoutGrid, Bell, ChevronDown } from "lucide-react";
import { useCreateAssignmentMutation } from "@/data-access/assignment.api";
import { useResponseHandler } from "@/hooks/use-response-handler";
import { DashboardLayout } from "@/components/global/dashboard-layout";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QuestionTypeConfig {
  type: string;
  count: number;
  marks: number;
}

const PRESET_QUESTION_TYPES = [
  "Multiple Choice Questions",
  "Short Questions",
  "Diagram/Graph-Based Questions",
  "Numerical Problems",
  "Long Questions",
];

export default function CreateAssignment() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  
  // Set default values matching Screenshot 3
  const [questionTypes, setQuestionTypes] = useState<QuestionTypeConfig[]>([
    { type: "Multiple Choice Questions", count: 4, marks: 1 },
    { type: "Short Questions", count: 3, marks: 2 },
    { type: "Diagram/Graph-Based Questions", count: 5, marks: 5 },
    { type: "Numerical Problems", count: 5, marks: 5 },
  ]);

  const [createAssignment, { isLoading }] = useCreateAssignmentMutation();
  const { handleApiResponse } = useResponseHandler();

  // Handle counters
  const handleUpdateCount = (index: number, delta: number) => {
    const updated = [...questionTypes];
    const newCount = Math.max(0, updated[index].count + delta);
    updated[index].count = newCount;
    setQuestionTypes(updated);
  };

  const handleUpdateMarks = (index: number, delta: number) => {
    const updated = [...questionTypes];
    const newMarks = Math.max(1, updated[index].marks + delta);
    updated[index].marks = newMarks;
    setQuestionTypes(updated);
  };

  const handleAddQuestionType = () => {
    setQuestionTypes([...questionTypes, { type: "Short Questions", count: 2, marks: 2 }]);
  };

  const handleRemoveQuestionType = (index: number) => {
    if (questionTypes.length > 1) {
      setQuestionTypes(questionTypes.filter((_, i) => i !== index));
    }
  };

  const handleTypeChange = (index: number, value: string) => {
    const updated = [...questionTypes];
    updated[index].type = value;
    setQuestionTypes(updated);
  };

  // Calculate totals
  const totalQuestions = questionTypes.reduce((acc, q) => acc + q.count, 0);
  const totalMarks = questionTypes.reduce((acc, q) => acc + q.count * q.marks, 0);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Assignment title is required.");
      return;
    }
    if (!dueDate) {
      toast.error("Due date is required.");
      return;
    }
    if (totalQuestions <= 0) {
      toast.error("Please add at least one question.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("dueDate", new Date(dueDate).toISOString());
    formData.append("questionTypes", JSON.stringify(questionTypes));
    formData.append("additionalInstructions", additionalInstructions);
    

    
    if (file) {
      formData.append("file", file);
    }

    await handleApiResponse(
      () => createAssignment(formData).unwrap(),
      {
        successMessage: "Assignment queued for generation!",
        onSuccess: () => {
          router.push("/");
        },
      }
    );
  };

  return (
    <DashboardLayout>
      {/* Top Header Pill Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push("/")} className="text-slate-400 hover:text-slate-600 transition-colors">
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
            <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-red-500 border border-white" />
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div className="flex items-center gap-3 cursor-pointer group">
            <Avatar className="h-9 w-9 ring-2 ring-slate-100 shrink-0">
              <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="John Doe" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-800 group-hover:text-slate-900 transition-colors">John Doe</span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Title Section */}
      <div className="flex items-start gap-3 mb-4 px-1">
        <div className="h-3.5 w-3.5 rounded-full bg-emerald-500 mt-2.5 shrink-0 shadow-sm shadow-emerald-500/20" />
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight font-lexend leading-none">
            Create Assignment
          </h1>
          <p className="text-slate-500 text-sm mt-1.5 font-medium">
            Set up a new assignment for your students.
          </p>
        </div>
      </div>

      {/* Stepper horizontal line indicator */}
      <div className="flex w-full h-1 bg-slate-200 rounded-full mb-8 overflow-hidden max-w-7xl">
        <div className="w-1/2 h-full bg-neutral-700" />
        <div className="w-1/2 h-full bg-slate-200" />
      </div>

      {/* Form Container */}
      <div className="max-w-7xl mx-auto space-y-6">
        <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 md:p-8">
          <CardContent className="p-0 space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight font-lexend">
                Assignment Details
              </h2>
              <p className="text-slate-400 text-xs mt-1">
                Basic information about your assignment
              </p>
            </div>

            {/* Assignment Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-slate-700 text-xs font-bold uppercase tracking-wider">
                Assignment Title
              </Label>
              <Input
                id="title"
                type="text"
                placeholder="e.g. Electricity and Electrical Conductivity Quiz"
                className="bg-slate-50/50 border-slate-200 rounded-xl py-6 focus:border-purple-500 focus:ring-purple-500/20 text-slate-800 font-semibold"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* File Upload Box */}
            <div className="space-y-2">
              <Label className="text-slate-700 text-xs font-bold uppercase tracking-wider">
                Reference Material (Optional)
              </Label>
              <div
                className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-200 ${
                  file
                    ? "border-orange-500 bg-orange-50/30"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/40"
                }`}
                onClick={() => document.getElementById("fileInput")?.click()}
              >
                <input
                  id="fileInput"
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setFile(e.target.files[0]);
                    }
                  }}
                />
                <Upload className="h-9 w-9 text-orange-500 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700">
                  {file ? file.name : "Choose a file or drag & drop it here"}
                </p>
                <p className="text-xs text-slate-400 font-semibold mt-1">
                  JPEG, PNG, PDF, TXT upto 10MB
                </p>
                
                <button
                  type="button"
                  className="mt-4 px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-full transition-colors border border-slate-200 shadow-sm"
                >
                  Browse Files
                </button>
              </div>
              {file && (
                <button
                  type="button"
                  className="text-xs font-bold text-red-500 mt-1.5 hover:underline"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                >
                  Remove selected file
                </button>
              )}
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="dueDate" className="text-slate-700 text-xs font-bold uppercase tracking-wider">
                Due Date
              </Label>
              <div className="relative">
                <Input
                  id="dueDate"
                  type="date"
                  className="bg-slate-50/50 border-slate-200 rounded-xl py-6 pr-10 focus:border-purple-500 focus:ring-purple-500/20 text-slate-800 font-semibold w-full"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Question Type Counters Table */}
            <div className="space-y-4">
              <Label className="text-slate-700 text-xs font-bold uppercase tracking-wider block">
                Define Question Parameters
              </Label>

              <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 grid grid-cols-12 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  <div className="col-span-6 md:col-span-7">Question Type</div>
                  <div className="col-span-3 md:col-span-2 text-center">No. of Questions</div>
                  <div className="col-span-3 md:col-span-2 text-center">Marks</div>
                  <div className="col-span-1"></div>
                </div>

                <div className="divide-y divide-slate-100">
                  {questionTypes.map((qt, idx) => (
                    <div key={idx} className="px-4 py-4 grid grid-cols-12 items-center gap-2 bg-white">
                      {/* Select/Input */}
                      <div className="col-span-6 md:col-span-7 pr-4">
                        <Select
                          value={qt.type}
                          onValueChange={(val) => handleTypeChange(idx, val)}
                        >
                          <SelectTrigger className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 h-10 focus:outline-none">
                            <SelectValue placeholder="Select question type" />
                          </SelectTrigger>
                          <SelectContent>
                            {PRESET_QUESTION_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                            {!PRESET_QUESTION_TYPES.includes(qt.type) && (
                              <SelectItem value={qt.type}>{qt.type}</SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Question Count Counter */}
                      <div className="col-span-3 md:col-span-2 flex justify-center">
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-full px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateCount(idx, -1)}
                            className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-black text-slate-700">{qt.count}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateCount(idx, 1)}
                            className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Marks Counter */}
                      <div className="col-span-3 md:col-span-2 flex justify-center">
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-full px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => handleUpdateMarks(idx, -1)}
                            className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-black text-slate-700">{qt.marks}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateMarks(idx, 1)}
                            className="h-6 w-6 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <div className="col-span-1 flex justify-end">
                        {questionTypes.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestionType(idx)}
                            className="p-1.5 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Type & Totals Indicators */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={handleAddQuestionType}
                  className="flex items-center gap-2 text-xs font-extrabold text-neutral-800 hover:text-black hover:underline"
                >
                  <div className="h-5 w-5 rounded-full border-2 border-neutral-800 flex items-center justify-center font-bold text-xs">
                    +
                  </div>
                  Add Question Type
                </button>

                <div className="flex items-center gap-6 text-sm font-extrabold text-slate-700 self-end md:self-auto">
                  <div>
                    <span>Total Questions : </span>
                    <span className="text-slate-900 text-base">{totalQuestions}</span>
                  </div>
                  <div>
                    <span>Total Marks : </span>
                    <span className="text-slate-900 text-base">{totalMarks}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Instructions */}
            <div className="space-y-2">
              <Label htmlFor="instructions" className="text-slate-700 text-xs font-bold uppercase tracking-wider">
                Additional Information (For better output)
              </Label>
              <div className="relative">
                <Textarea
                  id="instructions"
                  placeholder="e.g Generate a question paper for 3 hour exam duration..."
                  className="bg-slate-50/50 border-slate-200 rounded-2xl min-h-[100px] pr-12 py-4 focus:border-purple-500 focus:ring-purple-500/20 text-slate-800 font-semibold"
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-4 bottom-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 hover:text-slate-700 transition-colors shadow-sm"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Actions matching screenshot 3 */}
        <div className="flex justify-between items-center pt-4">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="px-8 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-full transition-all duration-150 flex items-center gap-1.5 shadow-sm"
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-8 py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs rounded-full transition-all duration-150 flex items-center gap-1.5 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Generating..." : "Next →"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
