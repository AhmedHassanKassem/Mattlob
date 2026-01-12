import { JSX } from "react";
import { useTranslation } from "react-i18next";
import { UserPlus, CloudUpload, FileSearch, UserCheck, Users, FileText, ShieldCheck, LayoutDashboard } from "lucide-react";

/* ================= TYPES ================= */

interface Step {
  title: string;
  description: string;
  icon: () => JSX.Element;
}

/* ================= DATA ================= */

// All 8 steps in order (clockwise from top)
// function to get steps within the component to use translation hook
const getSteps = (t: any): Step[] => [
  {
    title: t("workflow_step1"),
    description: "",
    icon: () => <UserPlus size={24} />,
  },
  {
    title: t("workflow_step2"),
    description: "",
    icon: () => <CloudUpload size={24} />,
  },
  {
    title: t("workflow_step3"),
    description: "",
    icon: () => <FileSearch size={24} />,
  },
  {
    title: t("workflow_step4"),
    description: "",
    icon: () => <UserCheck size={24} />,
  },
  {
    title: t("workflow_step5"),
    description: "",
    icon: () => <Users size={24} />,
  },
  {
    title: t("workflow_step6"),
    description: "",
    icon: () => <FileText size={24} />,
  },
  {
    title: t("workflow_step7"),
    description: "",
    icon: () => <ShieldCheck size={24} />,
  },
  {
    title: t("workflow_step8"),
    description: "",
    icon: () => <LayoutDashboard size={24} />,
  },
];

/* ================= MAIN COMPONENT ================= */

export default function Workflow() {
  const { t, i18n } = useTranslation();
  const allSteps = getSteps(t);

  return (
    <section dir={i18n.language === 'ar' ? "rtl" : "ltr"} className="relative bg-[#f8fcfc] overflow-hidden font-sans py-12">
      <div className="max-w-7xl mx-auto px-4">

        {/* MOBILE & TABLET LAYOUT: STACKED */}
        <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-8 relative">
          {/* Vertical line connector for mobile (centered) */}
          <div className="absolute left-[2.45rem] md:left-1/2 top-4 bottom-4 w-0.5 bg-gray-200 -translate-x-1/2 hidden md:block"></div>

          {allSteps.map((step, index) => (
            <div key={index} className="flex items-center gap-6 relative z-10 group bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-[#0068a8] text-white rounded-xl shadow-lg transform transition-transform group-hover:scale-110">
                <step.icon />
              </div>
              <h3 className="text-gray-700 font-medium text-sm leading-relaxed">
                {step.title}
              </h3>
            </div>
          ))}
        </div>

        {/* DESKTOP LAYOUT: CIRCULAR */}
        <div className="hidden lg:block relative w-full max-w-2xl mx-auto">
          {/* Fixed aspect ratio container for circle */}
          <div className="relative w-full h-full pb-[100%]">
            {/* SVG CIRCULAR PATH */}
            <div className="absolute inset-0 pointer-events-none">
              <CircularPath />
            </div>

            {/* STEPS POSITIONED AROUND CIRCLE */}
            {allSteps.map((step, index) => (
              <CircularStepCard
                key={index}
                step={step}
                index={index}
                totalSteps={allSteps.length}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= SUB-COMPONENTS ================= */

interface CircularStepCardProps {
  step: Step;
  index: number;
  totalSteps: number;
}

function CircularStepCard({ step, index, totalSteps }: CircularStepCardProps) {
  // Calculate angle for this step (starting from top, going clockwise)
  // -90° is top (12 o'clock position)
  const angleInDegrees = -90 + (360 / totalSteps) * index;
  const angleInRadians = (angleInDegrees * Math.PI) / 180;

  // Circle parameters
  const radius = 40; // 42% of container
  const centerX = 50; // 50% (center)
  const centerY = 50; // 50% (center)

  // Calculate position
  const x = centerX + radius * Math.cos(angleInRadians);
  const y = centerY + radius * Math.sin(angleInRadians);

  return (
    <div
      className="absolute z-20 transform -translate-x-1/2 -translate-y-1/4"
      style={{
        left: `${x}%`,
        top: `${y}%`,
      }}
    >
      <div className="flex flex-col items-center text-center w-32 sm:w-40 group">
        {/* Icon Shape */}
        <div className="w-15 h-15 mb-3 flex items-center justify-center bg-[#0068a8] text-white shadow-lg transform transition-transform duration-300 group-hover:scale-110 rounded-[30px]">
          <div className="transform scale-110">
            <step.icon />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-gray-600 font-medium text-xs leading-relaxed px-1">
          {step.title}
        </h3>
      </div>
    </div>
  );
}

function CircularPath() {
  const totalSteps = 8;

  return (
    <svg
      viewBox="0 0 100 100"
      className="w-full h-full text-gray-100"
    >
      {/* Circular dashed path */}
      <circle
        cx="50"
        cy="50"
        r="40"
        fill="none"
        stroke="#9CA3AF"
        strokeWidth="0.1"
        strokeDasharray="0.5 1"
        strokeLinecap="round"
      />

      {/* Arrows around the circle */}
      {Array.from({ length: totalSteps }).map((_, i) => {
        // Place arrows between steps
        const angleOffset = 360 / totalSteps / 2; // Half step offset
        const angle = -90 + (360 / totalSteps) * i + angleOffset;
        const angleInRadians = (angle * Math.PI) / 180;

        const radius = 40;
        const x = 50 + radius * Math.cos(angleInRadians);
        const y = 50 + radius * Math.sin(angleInRadians);

        // Arrow points in the direction of rotation (tangent to circle)
        // Tangent is perpendicular to radius, so add 90° to the angle
        const arrowRotation = angle + 90;

        return (
          <g key={i} transform={`translate(${x}, ${y}) rotate(${arrowRotation})`}>
            <polygon points="-1.2,-0.9 1.2,0 -1.2,0.9" fill="#6B7280" />
          </g>
        );
      })}
    </svg>
  );
}


