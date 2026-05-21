"use client";

import { Screen } from "@/stores/user-store";
import { StepperContent } from "./stepper-content.js";

const steps = [
  { id: 1, label: "Overview", key: "overview" },
  { id: 2, label: "Skills & Expertise", key: "skills_and_expertise" },
  { id: 3, label: "Education", key: "education" },
  { id: 4, label: "Work Experience", key: "work_experience" },
  { id: 5, label: "Links", key: "links" },
];

export default function Stepper({
  currentScreen,
  setCurrentScreen,
}: {
  currentScreen: Screen;
  setCurrentScreen: (screen: Screen) => void;
}) {
  const currentStepId = steps.find((s) => s.key === currentScreen)?.id || 1;

  const handleStepChange = (stepId: number) => {
    const step = steps.find((s) => s.id === stepId);
    if (step) {
      setCurrentScreen(step.key as Screen);
    }
  };

  return (
    <div className="w-full">
      <div className="px-6 py-8">
        <StepperContent
          steps={steps}
          currentStep={currentStepId}
          onStepChange={handleStepChange}
        />
      </div>
    </div>
  );
}
