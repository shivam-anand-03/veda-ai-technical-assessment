"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ShieldAlert, Key, Eye, EyeOff, CheckCircle } from "lucide-react";
import { DashboardLayout } from "@/components/global/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function SettingsPage() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Load API key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem("openai_api_key");
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem("openai_api_key", apiKey.trim());
      setIsSaved(true);
      toast.success("OpenAI API Key saved successfully!");
      setTimeout(() => setIsSaved(false), 3000);
    } else {
      localStorage.removeItem("openai_api_key");
      toast.info("OpenAI API Key cleared.");
    }
  };

  const handleClear = () => {
    localStorage.removeItem("openai_api_key");
    setApiKey("");
    toast.info("OpenAI API Key cleared from browser.");
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/")}
          className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight font-lexend">
            Settings
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Configure integrations and application preferences.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card className="bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden">
          <CardHeader className="border-b border-slate-100 p-6">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Key className="h-5 w-5 text-purple-600" />
              OpenAI API Configuration
            </CardTitle>
            <p className="text-slate-500 text-xs mt-1">
              Provide your personal OpenAI API Key to power the worksheet generation. Keys are stored locally in your browser.
            </p>
          </CardHeader>
          
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="apiKey" className="text-slate-700 text-sm font-semibold">
                OpenAI API Key
              </Label>
              <div className="relative">
                <Input
                  id="apiKey"
                  type={showKey ? "text" : "password"}
                  placeholder="sk-proj-..."
                  className="bg-slate-50/50 border-slate-200 rounded-xl py-6 pr-12 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-slate-800 placeholder:text-slate-400 font-mono text-sm"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showKey ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <div className="flex gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200/60 text-xs text-amber-800 leading-relaxed">
              <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Security Note</p>
                <p>
                  Your API key is stored strictly within your browser's local storage and is sent only to the backend server to process worksheet creation requests. It is never stored on our database.
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handleClear}
              disabled={!apiKey}
              className="border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl text-sm"
            >
              Clear Key
            </Button>

            <Button
              onClick={handleSave}
              className="bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl flex items-center gap-1.5 shadow-sm px-6"
            >
              {isSaved ? (
                <>
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </DashboardLayout>
  );
}
