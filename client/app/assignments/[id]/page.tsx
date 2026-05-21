"use client";
import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Download, Award, ShieldAlert, Sparkles, User, GraduationCap, ClipboardList, CheckCircle2, XCircle, LayoutGrid, Bell, ChevronDown } from "lucide-react";
import { useGetAssignmentQuery, useSubmitResultMutation, useGetResultsQuery } from "@/data-access/assignment.api";
import { useResponseHandler } from "@/hooks/use-response-handler";
import { DashboardLayout } from "@/components/global/dashboard-layout";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function AssignmentDetail() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const { data: assignmentResponse, isLoading } = useGetAssignmentQuery(id);
  const { data: resultsResponse, refetch: refetchResults } = useGetResultsQuery(id);
  const [submitResult, { isLoading: isSubmitting }] = useSubmitResultMutation();
  const { handleApiResponse } = useResponseHandler();

  const assignment = assignmentResponse?.data;
  const results = resultsResponse?.data || [];

  // Simulate Attempt State
  const [examMode, setExamMode] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [section, setSection] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  // Grading result display
  const [gradedResult, setGradedResult] = useState<any>(null);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-500 border-t-transparent" />
            <p className="text-slate-400 text-sm font-semibold">Loading assignment paper...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!assignment) {
    return (
      <DashboardLayout>
        <div className="text-center py-20 bg-white border border-slate-200 rounded-3xl p-8 max-w-md mx-auto">
          <ShieldAlert className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-800">Assignment not found</h2>
          <Button onClick={() => router.push("/")} className="mt-6 bg-neutral-900 hover:bg-neutral-800 text-white rounded-full">
            Go Back
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const handleDownloadPdf = () => {
    const pdfUrl = `${process.env.NEXT_PUBLIC_WEB_SERVER_URL}/assignments/${id}/pdf`;
    window.open(pdfUrl, "_blank");
  };

  const handleSelectOption = (qId: string, option: string) => {
    setAnswers({ ...answers, [qId]: option });
  };

  const handleTextAnswerChange = (qId: string, value: string) => {
    setAnswers({ ...answers, [qId]: value });
  };

  const handleSubmitExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !rollNumber.trim() || !section.trim()) {
      alert("Please fill in all student details before submitting.");
      return;
    }

    await handleApiResponse(
      () => submitResult({
        id,
        studentName,
        rollNumber,
        section,
        answers
      }).unwrap(),
      {
        successMessage: "Exam submitted and graded successfully!",
        onSuccess: (data) => {
          setGradedResult(data.data);
          refetchResults();
          // Reset answers and details
          setAnswers({});
          setStudentName("");
          setRollNumber("");
          setSection("");
        }
      }
    );
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case "Easy":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Moderate":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Hard":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  // Calculate totals
  let totalQuestions = 0;
  let totalMarks = 0;
  const qTypes = assignment.questionTypes || [];
  qTypes.forEach((qt: any) => {
    totalQuestions += Number(qt.count || 0);
    totalMarks += Number(qt.count || 0) * Number(qt.marks || 0);
  });

  return (
    <DashboardLayout>
      {/* Top Header Pill Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (examMode) {
                setExamMode(false);
                setGradedResult(null);
              } else {
                router.push("/");
              }
            }}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-1">
        <div className="flex items-start gap-3">
          <div className="h-3.5 w-3.5 rounded-full bg-emerald-500 mt-2.5 shrink-0 shadow-sm shadow-emerald-500/20" />
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight font-lexend leading-none">
              {examMode ? "Simulate Attempt" : "Question Paper Output"}
            </h1>
            <p className="text-slate-500 text-sm mt-1.5 font-medium">
              {examMode ? `Simulating student exam attempt for ${assignment.title}` : `Worksheet view of ${assignment.title}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              setExamMode(!examMode);
              setGradedResult(null);
            }}
            variant="outline"
            className="border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-full font-bold text-xs px-6 py-5.5 shadow-sm flex items-center gap-2 transition-all duration-150"
          >
            <GraduationCap className="h-4 w-4" />
            {examMode ? "View Question Paper" : "Simulate Attempt"}
          </Button>

          <Button
            onClick={handleDownloadPdf}
            className="bg-neutral-900 hover:bg-neutral-800 text-white rounded-full font-bold text-xs px-6 py-5.5 shadow-sm flex items-center gap-2 transition-all duration-150"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Graded Result Modal Banner */}
      {gradedResult && (
        <Card className="bg-emerald-50 border border-emerald-200 rounded-3xl mb-8 p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <Award className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-800 font-lexend">Grading Successful!</h3>
              <p className="text-xs text-slate-500 font-medium">
                Attempt recorded for <span className="font-bold text-slate-700">{gradedResult.result.studentName}</span> (Roll No. {gradedResult.result.rollNumber})
              </p>
            </div>
          </div>
          <div className="text-center md:text-right">
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest block mb-0.5">Score Obtained</span>
            <span className="text-3xl font-black text-emerald-600 font-lexend leading-none">
              {gradedResult.score} <span className="text-sm font-normal text-slate-400">/ {totalMarks} Marks</span>
            </span>
          </div>
        </Card>
      )}

      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT/CENTER: CBSE-STYLE QUESTION PAPER (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* AI Assistant dark bubble matching Screenshot 4 */}
          <div className="bg-slate-800 text-slate-100 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex gap-3">
              <Sparkles className="h-5.5 w-5.5 text-orange-400 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold leading-relaxed max-w-lg text-slate-200">
                Certainly, Lakshya! Here is the customized Question Paper for your CBSE classes on: <span className="text-white font-bold">{assignment.title}</span>.
              </p>
            </div>
            <Button
              onClick={handleDownloadPdf}
              className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs rounded-full px-6 py-2.5 shadow-md flex items-center gap-1.5 transition-transform duration-150 active:scale-95 shrink-0 self-end md:self-auto"
            >
              <Download className="h-3.5 w-3.5" />
              Download as PDF
            </Button>
          </div>

          <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 md:p-10 relative overflow-hidden">
            {/* Design accents */}
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-500 via-orange-600 to-red-500" />
            
            {/* School Header */}
            <div className="text-center space-y-1 mb-8">
              <h2 className="text-xl md:text-2xl font-black text-slate-800 font-lexend tracking-wide">
                DELHI PUBLIC SCHOOL
              </h2>
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold">
                Sector-4, Bokaro Steel City
              </p>
              <div className="h-px bg-slate-100 max-w-sm mx-auto my-4" />
              <div className="grid grid-cols-2 text-[10px] font-black text-slate-500 max-w-md mx-auto pt-1 uppercase tracking-wider">
                <span>TIME ALLOWED: 45 MINUTES</span>
                <span>MAXIMUM MARKS: {totalMarks} MARKS</span>
              </div>
            </div>

            {/* Exam general instructions */}
            <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 text-[11px] text-slate-500 space-y-1 mb-8 leading-relaxed font-medium">
              <p className="font-extrabold text-slate-700 mb-1.5 text-xs">General Instructions:</p>
              <p>1. All questions are compulsory. Read the questions carefully before writing answers.</p>
              <p>2. Group questions in respective sections. Marks are indicated against each question.</p>
              {assignment.additionalInstructions && (
                <p>3. {assignment.additionalInstructions}</p>
              )}
            </div>

            {/* Simulated Form Details Input */}
            <form onSubmit={handleSubmitExam}>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-4 mb-8">
                <span className="text-xs text-slate-700 font-extrabold uppercase flex items-center gap-1.5">
                  <User className="h-4 w-4 text-purple-600" />
                  Student Details Header
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase">Name</label>
                    <Input
                      type="text"
                      placeholder="Enter Student Name"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      disabled={!examMode}
                      className="bg-white border-slate-200 text-slate-800 text-xs focus:border-purple-500 rounded-xl py-5"
                      required={examMode}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase">Roll Number</label>
                    <Input
                      type="text"
                      placeholder="e.g. 24"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      disabled={!examMode}
                      className="bg-white border-slate-200 text-slate-800 text-xs focus:border-purple-500 rounded-xl py-5"
                      required={examMode}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase">Section</label>
                    <Input
                      type="text"
                      placeholder="e.g. A"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      disabled={!examMode}
                      className="bg-white border-slate-200 text-slate-800 text-xs focus:border-purple-500 rounded-xl py-5"
                      required={examMode}
                    />
                  </div>
                </div>
              </div>

              {/* SECTIONS & QUESTIONS RENDER */}
              <div className="space-y-8">
                {((assignment.questions as any[]) || []).map((section: any, sIdx: number) => (
                  <div key={sIdx} className="space-y-4">
                    {/* Section Header */}
                    <div className="border-b border-slate-200 pb-2">
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider font-lexend flex items-center gap-2">
                        {section.title}
                      </h3>
                      <p className="text-xs text-slate-400 italic mt-0.5">{section.instruction}</p>
                    </div>

                    {/* Question List */}
                    <div className="space-y-6">
                      {(section.questions || []).map((q: any, qIdx: number) => (
                        <div key={q.id} className="space-y-3.5 p-4 md:p-5 rounded-2xl bg-slate-50/50 border border-slate-100">
                          
                          {/* Question Text */}
                          <div className="flex justify-between items-start gap-4">
                            <div className="text-slate-800 text-sm font-semibold flex gap-2">
                              <span>{qIdx + 1}.</span>
                              <span>{q.text}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Badge className={`text-[9px] border px-2 py-0.5 font-bold rounded ${getDifficultyColor(q.difficulty)}`}>
                                {q.difficulty}
                              </Badge>
                              <span className="text-[11px] font-extrabold text-slate-400">[{q.marks}M]</span>
                            </div>
                          </div>

                          {/* Options Choice (if MCQ) */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1.5 pl-6">
                              {q.options.map((opt: string, oIdx: number) => {
                                const isSelected = answers[q.id] === opt;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    disabled={!examMode}
                                    onClick={() => handleSelectOption(q.id, opt)}
                                    className={`text-left text-xs p-3.5 rounded-xl border transition-all duration-150 flex items-center gap-2.5 font-medium ${
                                      isSelected
                                        ? "bg-purple-50 border-purple-400 text-purple-700 shadow-sm"
                                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                                    }`}
                                  >
                                    <div
                                      className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                                        isSelected
                                          ? "border-purple-500 bg-purple-500 text-white"
                                          : "border-slate-300 bg-white"
                                      }`}
                                    >
                                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                                    </div>
                                    <span className="truncate">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Text Answer Input (if Short/Numerical in Exam Mode) */}
                          {(!q.options || q.options.length === 0) && examMode && (
                            <div className="pl-6 pt-1.5">
                              <Textarea
                                placeholder="Type your answer explanation here..."
                                value={answers[q.id] || ""}
                                onChange={(e) => handleTextAnswerChange(q.id, e.target.value)}
                                className="bg-white border-slate-200 text-slate-800 text-xs rounded-xl min-h-[80px]"
                                required
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Submit button in Exam Mode */}
              {examMode && (
                <div className="mt-10 border-t border-slate-100 pt-6 flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-neutral-900 hover:bg-neutral-800 text-white rounded-full px-8 py-5.5 shadow-md font-bold flex items-center gap-2 text-xs"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                        Submit Answer Sheet
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </Card>
        </div>

        {/* RIGHT PANEL: PAST ATTEMPTS LIST & METRIC CARDS (1/3 width) */}
        <div className="space-y-6">
          {/* Assignment Metric Card */}
          <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
              <ClipboardList className="h-4.5 w-4.5 text-purple-600" />
              Paper Overview
            </h3>
            <div className="space-y-3.5 text-xs text-slate-500 font-semibold">
              <div className="flex justify-between">
                <span>Sections:</span>
                <span className="font-bold text-slate-800">{assignment.questions ? (assignment.questions as any[]).length : 0} Sections</span>
              </div>
              <div className="flex justify-between">
                <span>Total Questions:</span>
                <span className="font-bold text-slate-800">{totalQuestions} Questions</span>
              </div>
              <div className="flex justify-between">
                <span>Max Exam Marks:</span>
                <span className="font-extrabold text-purple-600">{totalMarks} Marks</span>
              </div>
              <div className="flex justify-between">
                <span>Due Date:</span>
                <span className="font-bold text-slate-800">
                  {new Date(assignment.dueDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric"
                  }).replace(/\//g, "-")}
                </span>
              </div>
            </div>
          </Card>

          {/* Past Submissions list */}
          <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
              <GraduationCap className="h-4.5 w-4.5 text-purple-600" />
              Student Attempts ({results.length})
            </h3>
            
            {results.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs font-medium">
                No attempts recorded yet. Click "Simulate Attempt" to test.
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {results.map((res: any) => (
                  <div
                    key={res.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate">{res.studentName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-bold">
                        Roll: {res.rollNumber} • Sec: {res.section}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-extrabold text-emerald-600 text-sm font-lexend block">
                        {res.score} <span className="text-[10px] font-normal text-slate-400">/ {totalMarks}</span>
                      </span>
                      <span className="text-[9px] text-slate-400 font-semibold">
                        {new Date(res.submittedAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric"
                        }).replace(/\//g, "-")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Answer Key Reference (Teacher convenience) */}
          {assignment.answerKey && (
            <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-purple-600" />
                Solutions Key
              </h3>
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {(assignment.answerKey as any[]).map((ak: any, idx: number) => (
                  <div key={idx} className="space-y-1 text-xs">
                    <p className="font-bold text-slate-800">Question {idx + 1}:</p>
                    <p className="text-slate-500 leading-relaxed font-medium">{ak.answer}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}

const Loader2 = ({ className }: { className?: string }) => (
  <svg
    className={`animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);
