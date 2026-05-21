"use client";

interface Step {
  id: number;
  label: string;
  key?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  onStepChange: (stepId: number) => void;
}

export function StepperSteps({ steps, currentStep, onStepChange }: StepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-start justify-between relative">
        {steps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="flex items-start flex-1 relative">
              {/* Step Node */}
              <div className="flex flex-col items-center w-full">
                <button
                  onClick={() => onStepChange(step.id)}
                  className="relative flex items-center justify-center w-12 h-12 rounded-full border-[3px] transition-all duration-300 focus:outline-none hover:border-purple-600 z-10"
                  style={{
                    borderColor:
                      isActive || isCompleted ? "#7e22ce" : "#a855f7",
                    backgroundColor: "white",
                  }}
                  aria-label={`Step ${step.id}: ${step.label}`}
                >
                  {/* Inner filled dot for active */}
                  {isActive && (
                    <span
                      className="w-5 h-5 rounded-full transition-all duration-300 animate-pulse"
                      style={{ backgroundColor: "#7e22ce" }}
                    />
                  )}

                  {/* Checkmark for completed */}
                  {isCompleted && (
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M4 10l4.5 4.5L16 6"
                        stroke="#7e22ce"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                {/* Label */}
                <span
                  className="mt-3 text-sm font-semibold whitespace-normal text-center px-2 max-w-[100px]"
                  style={{
                    color: isActive || isCompleted ? "#7e22ce" : "#a855f7",
                  }}
                >
                  {step.label}
                </span>
              </div>

              {/* Dashed Connector */}
              {!isLast && (
                <div className="absolute top-6 left-[50%] w-[calc(100%-24px)] h-0.5">
                  <div
                    className="w-full h-full border-t-2 border-dashed"
                    style={{
                      borderColor:
                        isCompleted ? "#7e22ce" : "#c084fc",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
