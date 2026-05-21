"use client";

import { toast } from "sonner";
import { CheckCircle2, AlertCircle, AlertTriangle } from "lucide-react";

const commonClasses = `
  flex items-center gap-3
  px-4 py-3
  text-sm font-medium
  rounded
  backdrop-blur-md 
  border
  transition-all duration-500
  w-full sm:w-[380px]
  font-inter
  animate-in fade-in slide-in-from-top-4
`;

export const successToast = (message: string) => {
  toast.success(message, {
    unstyled: true,
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
    className: `${commonClasses} bg-zinc-900/90 border-emerald-500/20 text-emerald-50`,
    duration: 3000,
  });
};

export const errorToast = (message: string) => {
  toast.error(message, {
    unstyled: true,
    icon: <AlertCircle className="w-5 h-5 text-rose-400" />,
    className: `${commonClasses} bg-zinc-900/90 border-rose-500/20 text-rose-50`,
    duration: 5000,
  });
};

export const warningToast = (message: string) => {
  toast.warning(message, {
    unstyled: true,
    icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    className: `${commonClasses} bg-zinc-900/90 border-amber-500/20 text-amber-50`,
    duration: 4000,
  });
};
