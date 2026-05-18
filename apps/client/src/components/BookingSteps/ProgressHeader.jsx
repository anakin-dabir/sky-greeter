import React from "react";
import { CheckCheck } from "lucide-react";

export default function ProgressHeader({ step, t }) {
  const steps = [
    { id: 1, label: t("bookingStep2.service") || "Service" },
    { id: 2, label: t("bookingStep2.flight") || "Flight" },
    { id: 3, label: t("bookingStep2.passenger") || "Passenger" },
    { id: 4, label: t("bookingStep2.package") || "Package" },
    { id: 5, label: t("bookingStep2.coordination") || "Coordination" },
    { id: 6, label: t("bookingStep2.payment") || "Payment" },
  ];

  return (
    <div className="flex items-center justify-center mb-5 w-full overflow-auto py-2">
      <div className="flex items-center gap-2 max-w-full">
        {steps.map((s, index) => (
          <React.Fragment key={s.id}>
            <div className="flex items-center gap-2">
              {/* Step Circle */}
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all duration-300
                ${step >= s.id ? "bg-[#55ACE2] text-white" : "bg-[#D9D9D9] text-white"}`}
              >
                {step > s.id ? <CheckCheck className="w-4 h-4" /> : <span>{s.id}</span>}
              </div>

              {/* Step Label */}
              <span
                className={`text-xs md:text-sm font-semibold whitespace-nowrap transition-colors duration-300
                ${step > s.id ? "text-[#55ACE2]" : "text-[#8E8E8E]"}`}
              >
                {s.label}
              </span>
            </div>

            {/* Connecting Dotted Line */}
            {index < steps.length - 1 && (
              <div className="flex items-center">
                <div
                  className={`w-4 h-0 border-t-2 border-dotted transition-colors duration-300
                  ${step > s.id ? "border-[#55ACE2]" : "border-[#D9D9D9]"}`}
                ></div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
