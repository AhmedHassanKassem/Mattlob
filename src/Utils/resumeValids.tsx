import { IResume } from "../Interfaces/interface";


/* ---------- Helpers ---------- */
const hasValue = (val?: string) => Boolean(val && val.trim() !== "");

const hasObject = (obj?: object) =>
  Boolean(obj && Object.keys(obj).length > 0);

/* ---------- Step 1: Personal Data ---------- */
export const isPersonalDataComplete = (resume?: IResume): boolean => {
  if (!resume) return false;

  return Boolean(
    hasValue(resume.full_name) &&
    hasValue(resume.email) &&
    hasValue(resume.phone) &&
    hasValue(resume.address_info) &&
    hasObject(resume.country) &&
    hasObject(resume.city)
  );
};

/* ---------- Step 2: Education ---------- */
export const isEducationComplete = (resume?: IResume): boolean =>
  Boolean(resume?.education && resume.education.length > 0);

/* ---------- Step 3: Work History ---------- */
export const isWorkHistoryComplete = (resume?: IResume): boolean =>
  Boolean(resume?.work_History && resume.work_History.length > 0);

/* ---------- Step 4: Skills ---------- */
export const isSkillsComplete = (resume?: IResume): boolean =>
  Boolean(resume?.skills && resume.skills.length > 0);



/* ---------- Progress Helper ---------- */
export const getLastAllowedPath = (resume?: IResume): string => {
  if (!isPersonalDataComplete(resume)) return "/build-resume/fill-data";
  if (!isEducationComplete(resume)) return "/build-resume/add-educ";
  if (!isWorkHistoryComplete(resume)) return "/build-resume/work-history";
  if (!isSkillsComplete(resume)) return "/build-resume/add-skills";

  return "/build-resume/pdf-download";
};
