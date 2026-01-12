import { RefObject } from "react";
import { MessageType } from "./Enums";

export interface IAllEnAndAr {
  id?: number
  en_name: string;
  ar_name: string;
}
export interface IExperience {
  id?: number
  role: IJobTiltes;
  company: string;
  from_year: string;
  to_year: string;
  from_month: string;
  to_month: string;
  address_info: string;
  remote: boolean;
  employmentType: string;
  present: boolean;
  country: ICountry;
  city: ICountry;
  province: ICountry;
  village: ICountry;
  details: string;
}
export interface IVolunteer {
  id?: number
  role: string;
  company: string;
  from_year: string;
  to_year: string;
  from_month: string;
  to_month: string;
  country: ICountry;
  city: ICountry;
  details?: string;
}
export interface ICourse {
  id?: number
  course_name: string;
  institution: string;
  course_type: boolean;
  from_year: string;
  to_year: string;
  from_month: string;
  to_month: string;
  country: ICountry;
  city: ICountry;
  details: string;
}
export interface ILanguage {
  id?: number
  language?: string;
  proficiency?: string
}
export interface ICertification {
  id?: number
  name?: string;
  issuer?: string;
  date?: string;
}
export interface IUniversityAndInsts {
  id?: number,
  ar_name?: string,
  en_name?: string,
  fr_name?: string,
  de_name?: string,
  edu_type_id?: number
}
export interface ISpecialty {
  id?: number,
  ar_name?: string,
  en_name?: string,
  fr_name?: string,
  de_name?: string,
  education_id?: number,
  institute_id?: number
}
export interface IJobTitleDescription {
  id?: number,
  ar_name?: string,
  en_name?: string,
  fr_name?: string,
  de_name?: string,
  jobTitle_Id?: number,
}
export interface IEducation {
  id?: number
  edu_level: string;
  edu_type: string;
  university: IUniversityAndInsts;
  institute: IUniversityAndInsts;
  specialty: ISpecialty;
  college: IUniversityAndInsts;
  country: ICountry;
  city: ICountry;
  from_year: string;
  to_year: string;
}
export interface ILinks {
  id?: number
  link: string;
}

export interface IResume {
  full_name?: string;
  city?: ICountry;
  country?: ICountry
  village?: ICountry
  province?: ICountry
  address_info?: string
  phone?: string
  email?: string
  summary?: string;
  birth_date?: string;
  birth_place?: string;
  gender?: string;
  nationality?: string;
  marital_status?: string;
  military_status?: string;
  proficiency?: string;
  languages?: ILanguage[]
  work_History?: IExperience[];
  volunteers?: IVolunteer[];
  public_service?: IVolunteer[];
  courses?: ICourse[];
  skills?: ISkills[];
  education?: IEducation[];
  personal_Links?: string[];
  image?: IImage
  attach?: ICVAttach
  certifications?: ICertification[];
}
export interface tempProps {
  ref?: RefObject<HTMLDivElement | null>;
  selectedTempId?: number
  resume?: IResume
  disableScale?: boolean
  color?: string,
  accentColor?: string,
  className?: string,
  image?: IImage
  withCol?: boolean,
  withImg?: boolean,
  userTemps?: any[]
}
export interface ICVAttach {
  id?: number
  attach_type_id?: number
  path?: string
}
export interface ICandidateLogin {
  email: string;
  password: string;
}
export interface IPreviousDesignation {
  id_previous?: number
  previous_designation?: string;
  previous_company?: string;
  from_month?: number;
  from_year?: number;
  to_month?: number;
  to_year?: number;
}
export interface ICandidateRegister {
  Name?: string;
  Email?: string;
  Mobile?: string;
  Password?: string;
  role_id?: number;
  Confirm_Password?: string;
}

export interface IGrade {
  id?: number;
  Grade_name?: string;
}
export interface IEduType {
  id?: number;
  Ar_name?: string;
  En_name?: string;
  Fr_name?: string;
  De_name?: string;
}
export interface INotifyPeriod {
  id?: number;
  NoticePeriod?: string;
}

export interface ICountry {
  id?: number;
  ar_name?: string;
  en_name?: string;
  fr_name?: string,
  de_name?: string,
  gre_name?: string,
  it_name?: string,
  heb_name?: string
}


export interface ISpecialty {
  id?: number;
  ar_name?: string;
  en_name?: string;
  fr_name?: string;
  de_name?: string;
  education_id?: number;
  institute_id?: number;
}
export interface IJobTiltes {
  id?: number;
  ar_name?: string;
  en_name?: string;
  fr_name?: string;
  de_name?: string;
}

export interface IQualifs {
  id?: number;
  ar_name?: string;
  en_name?: string;
  fr_name?: string;
  de_name?: string;
}
export interface IQualifsType {
  id?: number;
  ar_name?: string;
  en_name?: string;
  edu_type_id?: number;

}
export interface ISkills {
  id?: number;
  ar_name?: string;
  en_name?: string;
  fr_name?: string;
  de_name?: string;
}
export interface IRole {
  id?: number;
  roleArName?: string;
  roleEnName?: string;
  is_active?: boolean
}

export interface ICVData {
  temp_id?: number,
  color?: string
  heading?: string,
  work_History?: string,
  volunteers?: string,
  public_service?: string,
  education?: string,
  languages?: string,
  courses?: string,
  skills?: string,
  personal_Links?: string,
  is_paid?: boolean
  image?: IImage
  attach?: ICVAttach
}
export interface IImage {
  title?: string,
  description?: string,
  base64Image?: string,
  fileExtension?: string
}

export const EMAIL_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
export const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';

export interface IUser {
  user_id?: number
  name?: string;
  email?: string;
  role_id?: string
}
export interface IMessageDetail {
  code: number
  message: string
}

export interface IApiResponseMessage {
  messageType: MessageType
  messageTypeName: string
  messages: IMessageDetail[]
}

export interface IJobSections {
  id: number,
  ar_name: string,
  en_name: string,
  fr_name?: string,
  de_name?: string,
}
export interface IJobTypes {
  id: number,
  ar_name: string,
  en_name: string,
  fr_name?: string,
  de_name?: string,
}
export interface IJobData {
  id: number,
  ar_name: string,
  en_name: string,
  agency_name: string,
  section_id: number,
  type_id: number,
  comment: string,
  working_from: string,
  duration: string,
  experience: string,
  salary_range: string,
  placement_fee: string,
  getPaid_fee: string,
  notice_period: string,
  noOf_vacancy: number,
  cv_limit: number,
  agency_limit: number,
  special_notes: string,
  location: string,
  isPriority: boolean,
  job_description: string,
  job_Sections: IJobSections,
  job_Types: IJobTypes
}


export interface ICandidateJobs {
  id?: number,
  job_id?: number,
  status_id?: number,
  status_ar_name?: string,
  status_en_name?: string

}
export interface ICandidate {
  id?: number,
  jobs?: ICandidateJobs[]
  ar_name?: string,
  en_name?: string,
  email?: string,
  mobile_number?: string,
  city?: string,
  current_company?: string,
  current_job_title?: string,
  experience_month?: number,
  experience_year?: number,
  current_salary?: string,
  nationality?: string,
  notice_period?: string,
  cv?: null,
  job_ar_name?: string,
  job_en_name?: string,
  agency_name?: string,
  status_id?: number,
  is_viewed?: boolean,
  status_ar_name?: string,
  status_en_name?: string
  image?: {
    title?: string,
    description?: string,
    base64Image?: string,
    fileExtension?: string
  }
}


export interface IDuration {
  id?: number,
  ar_name?: string,
  en_name?: string,
  days?: number
}
export interface IDurationPrices {
  id?: number,
  ar_name?: string,
  en_name?: string,
  price?: number,
  discount?: number,
  duration_id?: number,
  description?: string
}


export interface ITrainingImage {
  title?: string,
  description?: string,
  base64Image?: string,
  fileExtension?: string
}
export interface IAddTraining {
  id?: number,
  cat_id?: number,
  ar_name?: string,
  en_name?: string,
  ar_description?: string,
  description?: string,
  link_path?: string,
  price?: number,
  courseImage?: ITrainingImage
}


export interface ITraining {
  id?: number,
  cat_id?: number,
  ar_name?: string,
  en_name?: string,
  description?: string,
  ar_description?: string,
  link_path?: string,
  image_id?: number,
  price?: number,
  image?: string
  rate?: number
  userRates?: IRateCourse[]
}
export interface IRateCourse {
  userRate_id?: number
  user_id?: number
  course_id?: number
  comment?: string,
  name?: string,
  rate?: number,
}
export interface ITrainingCategory {
  id?: number,
  ar_name?: string,
  en_name?: string,
  image_id?: number,
  image?: ITrainingImage
}
export interface ITrainingCategories {
  id?: number,
  ar_name?: string,
  en_name?: string,
  description?: string,
  link_path?: string,
  image_id?: number,
  price?: number,
  image?: string
}
export interface ICourseCategories {
  id?: number,
  ar_name?: string,
  en_name?: string,
  description?: string,
  link_path?: string,
  image_id?: number,
  price?: number,
  image?: string
}

export interface IEditProfile {
  name: string,
  mobile: string,
  dob: string,
  city_id: number,
  marital_status_id?: number,
  military_status_id?: number,
  exemption_reason_id?: number,
  car_licence: boolean,
  bike_licence: boolean,
  passeport_num: string,
  weight: number,
  tall: number,
  user_image: IImage | null,
  user_cv: IImage | null,
  user_promo: IImage | null,
}
export interface IProfile {
  name: string,
  mobile: string,
  dob: string,
  email?: string,
  password?: null, // Added based on JSON, though usually not useful in frontend profile
  city_id: number,
  city_ar_name: string,
  city_en_name: string,
  gov_id: 49,
  gov_ar_name: string,
  gov_en_name: string,
  country_id: 1,
  country_ar_name: string,
  country_en_name: string,
  marital_status: IAllEnAndAr,
  military_status: IAllEnAndAr,
  exexemption_reason: IAllEnAndAr,
  car_licence: boolean,
  bike_licence: boolean,
  passeport_num: string,
  weight: number,
  tall: number,
  experience: IProfileExp[],
  education: IProfileEdu[],
  skills: ISkills[],
  lang: ILanguage[],
  user_image: IImage | null, // Note: The JSON shows a different structure than base64 IImage, but we might handle both or it's a specific response type.
  image_id?: number,
  user_cv: IImage | null,
  cv_id?: number,
  user_promo: IImage | null,
  promo_vedio_id?: number,

  job_title_id: number,
  jobTitle?: {
    id: number,
    ar_name: string,
    en_name: string
    [key: string]: any
  } | null,

  job_description: string,
  description?: string | null, // From JSON
  company: string,

  last_update?: string
}
export interface ICompanyProfile {
  name: string,
  mobile: string,
  description: string,
  speciality_id: number,
  speciality_field: ISpecialty | null,
  user_image: IImage | null,
  employees_num: number,
  established: string,
  site: string,
  sub: string
}
export interface IProfileExp {
  id?: number,
  company?: string,
  from_date?: string,
  to_date?: string,
  city_id?: number,
  city_ar_name?: string,
  city_en_name?: string,
  gov_id?: number,
  gov_ar_name?: string,
  gov_en_name?: string,
  country_ar_name?: string,
  country_en_name?: string,
  jobTitle_id?: number,
  jobTitle_ar_name?: string,
  jobTitle_en_name?: string,
  job_description?: string,
  job_title_name?: string,
  is_working_now?: boolean,
  is_remote?: boolean,
  country_id?: number
}
export interface IProfileEdu {
  id?: number,
  edu_type_id?: number,
  edu_type_ar_name?: string,
  edu_type_en_name?: string,
  university_institute_id?: number,
  university_institute_ar_name?: string,
  university_institute_en_name?: string,
  college_id?: number,
  college_ar_name?: string,
  college_en_name?: string,
  speciality_id?: number,
  speciality_ar_name?: string,
  speciality_en_name?: string,
  from_date?: string,
  to_date?: string,
  country_id?: number,
  country_ar_name?: string,
  country_en_name?: string,
  city_id?: number,
  city_ar_name?: string,
  city_en_name?: string,
}
export interface IProfileLang {
  id?: number,
  ar_name?: string,
  en_name?: string,
  proficiency_id?: number,
  proficiency_ar_name?: string,
  proficiency_en_name?: string
}
