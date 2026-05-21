"use client";
import { StepperSteps } from "./stepper-steps.js";

interface Step {
  id: number;
  label: string;
  key?: string;
}

interface StepperContentProps {
  steps: Step[];
  currentStep: number;
  onStepChange: (stepId: number) => void;
}

export function StepperContent({
  steps,
  currentStep,
  onStepChange,
}: StepperContentProps) {
  return (
    <div className="w-full">
      <StepperSteps
        steps={steps}
        currentStep={currentStep}
        onStepChange={onStepChange}
      />
    </div>
  );
}
