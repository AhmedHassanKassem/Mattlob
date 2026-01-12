import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  isPersonalDataComplete,
  isEducationComplete,
  isWorkHistoryComplete,
  isSkillsComplete,
  getLastAllowedPath,
} from "../Utils/resumeValids";
import { toast } from "react-toastify";

interface StepGuardProps {
  step: number;
  children: React.ReactNode;
}

const StepGuard: React.FC<StepGuardProps> = ({ step, children }) => {
  const resumeData = localStorage.getItem("resumeData")
    ? JSON.parse(localStorage.getItem("resumeData")!)
    : null;
  const location = useLocation();

  const isAllowed = () => {
    switch (step) {
      case 1:
        return true;
      case 2:
        return isPersonalDataComplete(resumeData);
      case 3:
        return isEducationComplete(resumeData);
      case 4:
        return isWorkHistoryComplete(resumeData);
      case 5:
        return isSkillsComplete(resumeData);
      default:
        return false;
    }
  };

  const allowed = isAllowed();

  useEffect(() => {
    if (!allowed) {
      toast.info("Please complete the previous steps first.");
    }
  }, [allowed]);

  if (!allowed) {
    return (
      <Navigate
        to={getLastAllowedPath(resumeData)}
        state={{ from: location }}
        replace
      />
    );
  }

  return <>{children}</>;
};

export default StepGuard;
