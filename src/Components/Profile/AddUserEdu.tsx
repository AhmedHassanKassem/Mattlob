import { FC, useEffect, useState } from "react";
import { ICountry, IProfileEdu, IProfileExp, IProfileLang, IQualifsType, ISkills, ISpecialty, IUniversityAndInsts } from "../../Interfaces/interface";
import { axiosInst } from "../../axios/axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../Redux/store";
import { useTranslation } from "react-i18next";
import Select from "../../Containers/Select";
import CheckboxAdvanced from "../../Containers/AnimateChekbox";
import { toast } from "react-toastify";
import { getUserProfileAction } from "../../Redux/GetUserProfile/getUserProfileAction";
import { Edit, Trash2, PlusCircle } from "lucide-react";
import { ClipLoader } from "react-spinners";
import Button from "../../Containers/Button";

const years = Array.from({ length: 2030 - 1960 + 1 }, (_, i) => (2030 - i).toString());

export interface EditProps {
  token?: string;
  experience?: IProfileExp[]
  education?: IProfileEdu[]
  skills?: ISkills[]
  languages?: IProfileLang[]
}

const AddUserEdu: FC<EditProps> = ({ token, education }) => {
  const [eduId, setEduId] = useState(0);
  const [loading, setLoading] = useState(false);
  const isDark = useSelector((state: RootState) => state.isDark.isDark);
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();
  const lang = useSelector((state: RootState) => state.lang.lang);
  const [eduLevels, setEduLevels] = useState<IQualifsType[]>([]);
  const [universities, setUniversities] = useState<IUniversityAndInsts[]>([]);
  const [colleges, setColleges] = useState<IUniversityAndInsts[]>([]);
  const [specialties, setSpecialties] = useState<ISpecialty[]>([]);
  const [countries, setCountries] = useState<ICountry[]>([]);
  const [governs, setGoverns] = useState<ICountry[]>([]);
  const [edu, setEdu] = useState({
    id: 0,
    edu_type_id: 0,
    university_institute_id: 0,
    college_id: 0,
    speciality_id: 0,
    from_date: "",
    to_date: "",
    country_id: 0,
    city_id: 0,
    is_remote: false,
    is_current: false,
  });

  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const getName = (obj: any, lang: string) => {
    return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || "";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? dateString : date.getFullYear().toString();
  };

  const getAllEduLevels = async () => {
    try {
      const res = await axiosInst.get("/api/Common/GetAllEducationType", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEduLevels(res.data.data || []);
    } catch (error) {
      console.error("Error getting edu levels", error);
    }
  };

  const getUniversitiesByLevel = async (levelId: number) => {
    if (!levelId) {
      setUniversities([]);
      return;
    }
    try {
      const res = await axiosInst.get("/api/Common/GetUniversityInstituteByEducationType", {
        headers: { Authorization: `Bearer ${token}` },
        params: { id: levelId },
      });
      setUniversities(res.data.data || []);
    } catch (error) {
      console.error("Error getting universities", error);
      setUniversities([]);
    }
  };

  const getAllColleges = async () => {
    try {
      const res = await axiosInst.get("/api/Common/GetAllEducation", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setColleges(res.data.data || []);
    } catch (error) {
      console.error("Error getting colleges", error);
    }
  };

  const getSpecialtiesByCollege = async (collegeId?: number) => {
    if (!collegeId) {
      setSpecialties([]);
      return;
    }
    try {
      const res = await axiosInst.get(`/api/Common/GetSpecialtyByEduId?facultyId=${collegeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSpecialties(res.data.data || []);
    } catch (error) {
      console.error("error getting specialties", error);
    }
  };

  const getSpecialtiesByInstitute = async (instituteId?: number) => {
    if (!instituteId) {
      setSpecialties([]);
      return;
    }
    try {
      const res = await axiosInst.get(`/api/Common/GetSpecialtyByEduId?instituteId=${instituteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSpecialties(res.data.data || []);
    } catch (error) {
      console.log("error getting institute specialties");
    }
  };

  const getCountries = async () => {
    try {
      const res = await axiosInst.get("/api/Common/GetAllCountries");
      setCountries(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`);
      setGoverns(res.data.data || []);
    } catch (err) {
      console.error("Failed to load governments", err);
      setGoverns([]);
    }
  };

  useEffect(() => {
    getAllEduLevels();
    getAllColleges();
    getCountries();
  }, []);

  const handleChange = (field: string, value: any) => {
    setEdu((prev) => ({ ...prev, [field]: value }));
  };

  const handleLevelChange = async (levelId: number) => {
    handleChange("edu_type_id", levelId);
    handleChange("university_institute_id", 0);
    handleChange("college_id", 0);
    handleChange("speciality_id", 0);
    await getUniversitiesByLevel(levelId);
  };

  const handleUniversityChange = async (univId: number) => {
    handleChange("university_institute_id", univId);
    if (edu.edu_type_id === 2) {
      // Institute
      await getSpecialtiesByInstitute(univId);
    }
  };

  const handleCollegeChange = async (collegeId: number) => {
    handleChange("college_id", collegeId);
    await getSpecialtiesByCollege(collegeId);
  };

  const handleCountryChange = async (countryId: number) => {
    handleChange("country_id", countryId);
    handleChange("city_id", 0);
    await getGoverns(countryId);
  };

  const handleRemoteChange = (checked: boolean) => {
    setEdu((prev) => ({
      ...prev,
      is_remote: checked,
      city_id: checked ? 0 : prev.city_id,
    }));
  };


  const validate = () => {
    const newErrors: Partial<Record<string, string>> = {};
    if (!edu.edu_type_id) newErrors.edu_type_id = t("Required");
    if (!edu.university_institute_id) newErrors.university_institute_id = t("Required");
    if (edu.edu_type_id === 1 && !edu.college_id) newErrors.college_id = t("Required");
    if (!edu.speciality_id) newErrors.speciality_id = t("Required");
    if (!edu.from_date || edu.from_date === "0") newErrors.from_date = t("Required");
    if (!edu.is_current && (!edu.to_date || edu.to_date === "0")) newErrors.to_date = t("Required");

    if (!edu.is_remote) {
      if (!edu.country_id) newErrors.country_id = t("Required");
      if (!edu.city_id) newErrors.city_id = t("Required");
    }

    if (edu.to_date && edu.from_date && Number(edu.from_date) > Number(edu.to_date)) {
      newErrors.from_date = t("Start date cannot be after end date");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addEducation = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const dataToSend = {
        ...edu,
        id: eduId > 0 ? eduId : 0,
        from_date: edu.from_date ? `${edu.from_date}-01-01` : null,
        to_date: edu.to_date ? `${edu.to_date}-01-01` : null,
      };

      const endpoint = eduId > 0 ? "/api/Profile/EditEducation" : "/api/Profile/CreateEducation";
      const method = eduId > 0 ? "put" : "post";

      const res = await axiosInst[method](endpoint, dataToSend, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 200) {
        toast.success(eduId > 0 ? t("Education updated successfully") : t("Education added successfully"));
        dispatch(getUserProfileAction(token!));
        resetForm();
      }
    } catch (error) {
      console.error("Error in addEducation:", error);
      toast.error(t("Something went wrong"));
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEdu({
      id: 0,
      edu_type_id: 0,
      university_institute_id: 0,
      college_id: 0,
      speciality_id: 0,
      from_date: "",
      to_date: "",
      country_id: 0,
      city_id: 0,
      is_remote: false,
      is_current: false, // Reset is_current
    });
    setEduId(0);
    setErrors({});
  };

  const handleEdit = async (item: IProfileEdu & { country_id?: number; city_id?: number; is_current?: boolean }) => {
    setEduId(item.id || 0);
    await getUniversitiesByLevel(item.edu_type_id!);
    if (item.edu_type_id === 1) {
      await getSpecialtiesByCollege(item.college_id);
    } else {
      await getSpecialtiesByInstitute(item.university_institute_id);
    }
    if (item.country_id) {
      await getGoverns(item.country_id);
    }

    setEdu({
      id: item.id || 0,
      edu_type_id: item.edu_type_id || 0,
      university_institute_id: item.university_institute_id || 0,
      college_id: item.college_id || 0,
      speciality_id: item.speciality_id || 0,
      from_date: item.from_date ? new Date(item.from_date).getFullYear().toString() : "",
      to_date: item.to_date ? new Date(item.to_date).getFullYear().toString() : "",
      country_id: item.country_id || 0,
      city_id: item.city_id || 0,
      is_remote: (item as any).is_remote || false,
      is_current: item.is_current || false, // Set is_current from item
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await axiosInst.delete(`/api/Profile/DeleteEducation?id=${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200) {
        toast.success(t("Education deleted successfully"));
        dispatch(getUserProfileAction(token!));
      }
    } catch (error) {
      console.error(error);
      toast.error(t("Failed to delete"));
    }
  };

  return (
    <div>
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="grid grid-cols-12 gap-6" onSubmit={(e) => e.preventDefault()}>
          {/* Education Level */}
          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("Education Level")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                }`}
              onChange={(e) => handleLevelChange(Number(e.target.value))}
              errorMessage={errors.edu_type_id}
              value={edu.edu_type_id || 0}
              oneValue={
                <>
                  <option value={0}>{t("Choose")}</option>
                  {eduLevels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {getName(level, lang!)}
                    </option>
                  ))}
                </>
              }
            />
          </div>

          {/* University / Institute */}
          <div className="lg:col-span-6 col-span-12">
            <Select
              label={edu.edu_type_id === 1 ? t("University") : t("Institute")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                }`}
              disabled={!edu.edu_type_id}
              onChange={(e) => handleUniversityChange(Number(e.target.value))}
              errorMessage={errors.university_institute_id}
              value={edu.university_institute_id || 0}
              oneValue={
                <>
                  <option value={0}>{t("Choose")}</option>
                  {universities.map((univ) => (
                    <option key={univ.id} value={univ.id}>
                      {getName(univ, lang!)}
                    </option>
                  ))}
                </>
              }
            />
          </div>

          {/* College (Show only if University level) */}
          {edu.edu_type_id === 1 && (
            <div className="lg:col-span-6 col-span-12">
              <Select
                label={t("College")}
                labelClassname="block text-sm font-medium text-gray-700 mb-2"
                className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                  }`}
                onChange={(e) => handleCollegeChange(Number(e.target.value))}
                errorMessage={errors.college_id}
                value={edu.college_id || 0}
                oneValue={
                  <>
                    <option value={0}>{t("Choose")}</option>
                    {colleges.map((college) => (
                      <option key={college.id} value={college.id}>
                        {getName(college, lang!)}
                      </option>
                    ))}
                  </>
                }
              />
            </div>
          )}

          {/* Specialty */}
          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("Specialty")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                }`}
              disabled={edu.edu_type_id === 1 ? !edu.college_id : !edu.university_institute_id}
              onChange={(e) => handleChange("speciality_id", Number(e.target.value))}
              errorMessage={errors.speciality_id}
              value={edu.speciality_id || 0}
              oneValue={
                <>
                  <option value={0}>{t("Choose")}</option>
                  {specialties.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {getName(spec, lang!)}
                    </option>
                  ))}
                </>
              }
            />
          </div>

          {/* Dates */}
          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("From")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                }`}
              onChange={(e) => handleChange("from_date", e.target.value)}
              errorMessage={errors.from_date}
              value={edu.from_date || "0"}
              oneValue={
                <>
                  <option value="0">{t("Choose")}</option> {/* Added default option for "From" */}
                  {years.map((year) => (<option key={year} value={year}>{year}</option>))}
                </>
              }
            />
          </div>

          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("To")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                } ${edu.is_current ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed") : ""}`}
              disabled={edu.is_current}
              onChange={(e) => handleChange("to_date", e.target.value)}
              errorMessage={errors.to_date}
              value={edu.to_date || "0"}
              oneValue={
                <>
                  <option value="0">{t("Choose")}</option> {/* Added default option for "To" */}
                  {years.map((year) => (<option key={year} value={year}>{year}</option>))}
                </>
              }
            />
          </div>


          {/* Location */}
          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("Country")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"
                } ${edu.is_remote ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed") : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")}`}
              value={edu.country_id}
              disabled={edu.is_remote}
              onChange={(e) => handleCountryChange(Number(e.target.value))}
              errorMessage={errors.country_id}
              oneValue={
                <>
                  {countries?.map((country) => (
                    <option key={country.id} value={country.id}>
                      {getName(country, lang!)}
                    </option>
                  ))}
                </>
              }
            />
          </div>

          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("City")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"
                } ${edu.is_remote ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed") : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")}`}
              disabled={!edu.country_id || edu.is_remote}
              value={edu.city_id}
              onChange={(e) => handleChange("city_id", Number(e.target.value))}
              errorMessage={errors.city_id}
              oneValue={
                <>
                  {governs?.map((gov) => (
                    <option key={gov.id} value={gov.id}>
                      {getName(gov, lang!)}
                    </option>
                  ))}
                </>
              }
            />
          </div>

          {/* Remote */}
          <div className="flex items-center">
            <CheckboxAdvanced
              label={t("Remote")}
              name="is_remote"
              size="sm"
              labelClassName={`pl-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}
              checked={edu.is_remote}
              onChange={(checked: boolean) => handleRemoteChange(checked)}
            />
          </div>

          {/* Submit Button */}
          <div className="col-span-12 flex justify-end">
            <Button
              onClick={addEducation}
              disabled={loading}
              className={`py-3 px-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg ${isDark ? "bg-sky-500 text-white" : "bg-sky-600 text-white"
                }`}
              buttonContent={
                <div className="flex justify-center items-center gap-2">
                  {loading ? (
                    <ClipLoader size={20} color="#ffffff" />
                  ) : eduId > 0 ? (
                    <Edit size={20} />
                  ) : (
                    <PlusCircle size={20} />
                  )}
                  <span className="font-bold">
                    {eduId > 0 ? t("Update") : t("Add")}
                  </span>
                </div>
              }
            />
          </div>
        </div>
        {education && education.length > 0 && (
          <div className="mt-12 space-y-6 pb-10">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {education.map((item: IProfileEdu) => (
                <div
                  key={item.id}
                  className={`relative overflow-hidden rounded-3xl border backdrop-blur-sm transition-all duration-500 group hover:scale-[1.02] ${isDark
                    ? "bg-gradient-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50 shadow-2xl shadow-slate-900/50 hover:shadow-sky-500/10"
                    : "bg-white/80 border-slate-200/60 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-sky-200/60"
                    }`}
                >
                  <div className="relative p-7">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex flex-col space-y-3">
                        {/* Level and Specialty */}
                        <div>
                          <h4 className="font-bold bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent text-xl tracking-tight line-clamp-1 group-hover:from-sky-500 group-hover:via-blue-500 group-hover:to-indigo-500 transition-all duration-300">
                            {lang === "ar" ? item.edu_type_ar_name : item.edu_type_en_name}
                          </h4>
                          <p className={`font-semibold text-base ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                            {lang === "ar" ? item.speciality_ar_name : item.speciality_en_name}
                          </p>
                        </div>

                        {/* Univ / College */}
                        <div className="space-y-1">
                          <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            {lang === "ar" ? item.university_institute_ar_name : item.university_institute_en_name}
                          </p>
                          {item.college_id ? (
                            <p className={`text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                              {lang === "ar" ? item.college_ar_name : item.college_en_name}
                            </p>
                          ) : null}
                        </div>

                        {/* Date Range */}
                        <div
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${isDark ? "bg-slate-700/50 text-slate-300" : "bg-slate-100/80 text-slate-600"
                            } transition-colors duration-300`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span className="text-sm font-medium">{formatDate(item.from_date)}</span>
                          <span className="text-xs">—</span>
                          <span className="text-sm font-medium">
                            {item.to_date === null ? t("present") : formatDate(item.to_date)}
                          </span>
                        </div>

                        {/* Location Details */}
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-normal ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            {t("Location")}:
                          </span>
                          {(item as any).is_remote ? (
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                {t("Remote")}
                              </span>
                            </div>
                          ) : (
                            <p className={`text-sm font-medium ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                              {lang === "ar"
                                ? `${(item as any).city_ar_name || ""}${(item as any).city_ar_name ? ", " : ""}${(item as any).country_ar_name || ""}`
                                : `${(item as any).city_en_name || ""}${(item as any).city_en_name ? ", " : ""}${(item as any).country_en_name || ""}`}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div
                        className={`flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0 ${lang === "ar" ? "translate-x-2 group-hover:translate-x-0" : "-translate-x-2 group-hover:translate-x-0"
                          }`}
                      >
                        <Button
                          onClick={() => handleEdit(item)}
                          className={`p-2.5 rounded-xl transition-all duration-300 hover:rotate-6 active:scale-90 shadow-md ${isDark
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-blue-50 text-blue-600 border border-blue-200"
                            }`}
                          buttonContent={<Edit size={18} />}
                          btnTitle={t("edit")}
                        />
                        <Button
                          onClick={() => item.id && handleDelete(item.id)}
                          className={`p-2.5 rounded-xl transition-all duration-300 hover:-rotate-6 active:scale-90 shadow-md ${isDark
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : "bg-red-50 text-red-600 border border-red-200"
                            }`}
                          buttonContent={<Trash2 size={18} />}
                          btnTitle={t("delete")}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddUserEdu;
