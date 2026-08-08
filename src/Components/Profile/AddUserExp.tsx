import { FC, useEffect, useState } from "react";
import Input from "../../Containers/Input";
import { ICountry, IJobTiltes, IProfileExp } from "../../Interfaces/interface";
import { EditProps } from "./AddUserEdu";
import { axiosInst } from "../../axios/axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../Redux/store";
import { useTranslation } from "react-i18next";
import Select from "../../Containers/Select";
import CheckboxAdvanced from "../../Containers/AnimateChekbox";
import { toast } from "react-toastify";
import DatePicker from "../../Containers/DatePicker";
import { getUserProfileAction } from "../../Redux/GetUserProfile/getUserProfileAction";
import { Edit, Trash2, PlusCircle } from "lucide-react";
import { ClipLoader } from "react-spinners";
import Button from "../../Containers/Button";
import { getErrorMessage, logError } from "../../Utils/errors";

const AddUserExp: FC<EditProps> = ({ token, experience }) => {
  const [jobTitleSearch, setJobTitleSearch] = useState("");
  const [jobTitles, setJobTitles] = useState<IJobTiltes[]>([]);
  const [expId, setExpId] = useState(0);
  const [showJobTitles, setShowJobTitles] = useState(false);
  const [loadingJobTitle, setLoadingJobTitle] = useState(false);
  const [loading, setLoading] = useState(false);
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const { t } = useTranslation()
  const [countries, setCountries] = useState<ICountry[]>([])
  const [governs, setGoverns] = useState<ICountry[]>([])
  const dispatch: AppDispatch = useDispatch()
  const [exp, setExp] = useState({
    company: "",
    from_date: undefined as string | undefined,
    to_date: undefined as string | undefined,
    jobTitle_id: 0,
    city_id: 0,
    country_id: 0,
    job_description: "",
    job_title_name: "",
    is_working_now: false,
    is_remote: false,
  })



  const lang = useSelector((state: RootState) => state.lang.lang);
  const [errors, setErrors] = useState<Partial<Record<keyof IProfileExp, string>>>({});

  const handleJobTitleSelect = (jobId: number) => {
    setShowJobTitles(!showJobTitles)
    setExp({ ...exp, jobTitle_id: jobId, job_title_name: "" })
  }

  const getName = (obj: any, lang: string) => {
    return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || '';
  };



  const handleChange = (field: keyof IProfileExp, value: any) => {
    setExp(prev => ({ ...prev, [field]: value }))
  }

  const handleCheckWorking = (name: keyof IProfileExp, checked: boolean) => {
    setExp(prev => ({
      ...prev,
      [name]: checked,
      ...(name === "is_working_now" && {
        to_date: checked ? undefined : prev.to_date,
      }),
    }));
  };


  const getJobTitles = async (search: string) => {
    if (!search) return;
    setLoadingJobTitle(true);
    try {
      const res = await axiosInst.post(`/api/Common/SearchJobTitles`, { name: search }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setJobTitles(res.data.data || []);
      setShowJobTitles(true);
    } catch (error) {
      logError('AddUserExp.getJobTitles', error);
      setJobTitles([]);
    } finally {
      setLoadingJobTitle(false);
    }
  };
  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleSearchJobTitle = (val: string) => {
    setJobTitleSearch(val);
    getJobTitles(val);
    if (jobTitles.length === 0) {
      setExp({ ...exp, jobTitle_id: 0, job_title_name: val })

    }
  }
  const validateExperience = (exp: IProfileExp) => {
    const errors: Partial<Record<keyof IProfileExp, string>> = {};
    const requiredFields: (keyof IProfileExp)[] = [
      "company", "from_date", "to_date", "jobTitle_id"
    ];

    if (!exp.is_remote) {
      if (!exp.country_id) errors.country_id = t("Required");
      if (!exp.city_id) errors.city_id = t("Required");
    }

    requiredFields.forEach((key) => {
      if (key === "to_date" && exp.is_working_now) return;
      const value = exp[key];
      if (value === null || value === undefined || (typeof value === "string" && (value.trim() === "" || value === "0"))) {
        errors[key] = t("Required");
      }
    });

    if (exp.from_date && exp.to_date && !exp.is_working_now && new Date(exp.from_date) > new Date(exp.to_date)) {
      errors.from_date = t("Start date cannot be after end date");
    }

    return errors;
  };

  const addExperience = async () => {
    try {
      const newErrors = validateExperience(exp);
      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) return;


      setLoading(true);


      if (expId > 0) {

        const updatedExp = {
          ...exp,
          id: expId,
          from_date: exp.from_date || null,
          to_date: exp.is_working_now ? null : (exp.to_date || null)
        };

        console.log(updatedExp);

        const res = await axiosInst.put('/api/Profile/EditExperience', updatedExp, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 200) {
          toast.success(t("Experience updated successfully"));
        }
      } else {
        const newExp = {
          ...exp,
          from_date: exp.from_date || null,
          to_date: exp.is_working_now ? null : (exp.to_date || null)
        };

        const res = await axiosInst.post('/api/Profile/CreateExpereince', newExp, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.status === 200) {
          toast.success(t("Experience added successfully"));
        }
      }



      setExp({
        company: "",
        from_date: undefined,
        to_date: undefined,
        is_working_now: false,
        is_remote: false,
        city_id: 0,
        country_id: 0,
        jobTitle_id: 0,
        job_description: "",
        job_title_name: "",
      });
      setJobTitleSearch("");
      dispatch(getUserProfileAction(token!))
      setExpId(0);
    } catch (error) {
      logError('AddUserExp.addExperience', error);
      toast.error(getErrorMessage(error, t("Something went wrong")));
    } finally {
      setLoading(false);
    }
  };

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`);
      setGoverns(res.data.data || []);
    } catch (err) {
      logError('AddUserExp.getGoverns', err);
      setGoverns([]);
    }
  };

  const getCountries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllCountries');
      setCountries(res.data.data);
    } catch (err) {
      logError('AddUserExp.getCountries', err);
      setCountries([]);
    }
  }

  useEffect(() => {
    getCountries();
  }, []);

  const handleChangeCountry = async (value: number) => {
    setExp(prev => ({ ...prev, country_id: value }));
    await getGoverns(value || 0);
  };

  const handleChangeCity = (value: number) => {
    setExp(prev => ({ ...prev, city_id: value }));
  };

  const handleRemoteChange = (checked: boolean) => {
    setExp(prev => ({
      ...prev,
      is_remote: checked,
      city_id: checked ? 0 : prev.city_id,
      country_id: checked ? 0 : prev.country_id,
    }));
  };

  const handleEdit = async (expId: number) => {
    setExpId(expId || 0);
    const findExp = experience?.find((exp: IProfileExp) => exp.id === expId)
    await getCountries()
    await getGoverns(findExp?.country_id!)
    if (findExp?.jobTitle_id! > 0) {
      console.log(findExp?.jobTitle_en_name);

      const jobTitle = lang === 'ar' ? findExp?.jobTitle_ar_name : findExp?.jobTitle_en_name
      setJobTitleSearch(jobTitle!)
    } else {
      setJobTitleSearch(findExp?.job_title_name || "");
    }
    setExp({
      company: findExp?.company || "",
      from_date: findExp?.from_date || "",
      to_date: findExp?.to_date || "",
      jobTitle_id: findExp?.jobTitle_id || 0,
      city_id: findExp?.city_id || 0,
      job_description: findExp?.job_description || "",
      job_title_name: findExp?.job_title_name || "",
      is_working_now: findExp?.is_working_now || false,
      country_id: findExp?.country_id || 0,
      is_remote: findExp?.is_remote || false,
    });


    if (findExp?.country_id) {
      await getGoverns(findExp?.country_id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await axiosInst.delete(`/api/Profile/DeleteExperience?id=${id}`)
      if (res.status === 200) {
        toast.success(t("Experience deleted successfully"));
        dispatch(getUserProfileAction(token!))
      }
    } catch (error) {
      logError('AddUserExp.handleDelete', error);
      toast.error(getErrorMessage(error, t("Failed to delete")));
    }


  };

  return (
    <div>
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="grid grid-cols-12 gap-6" onSubmit={(e) => e.preventDefault()}>
          <div className="mb-2 lg:col-span-6 col-span-12 relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('Job title')}</label>
            <Input
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholderType={t("Search Job Title")}
              value={jobTitleSearch}
              errorMessage={errors.jobTitle_id}
              onChange={(e) => handleSearchJobTitle(e.target.value)}
              type="text"
            />
            {showJobTitles && jobTitles.length > 0 && (
              <div className="absolute z-10 w-full bg-white border border-gray-300 mt-1 max-h-60 overflow-y-auto rounded-md shadow-lg">
                {jobTitles.map((job) => (
                  <div
                    key={job.id}
                    className="p-2 hover:bg-sky-100 cursor-pointer"
                    onClick={() => {
                      handleJobTitleSelect(job.id!);
                      setJobTitleSearch(getName(job, lang!));
                    }}
                  >
                    {getName(job, lang!)}
                  </div>
                ))}
              </div>
            )}
            {loadingJobTitle && <p className="text-xs text-blue-500">{t("Searching...")}</p>}
          </div>

          <div className="mb-2 lg:col-span-6 col-span-12">
            <Input
              label={t('Company')}
              labelClass="block text-sm font-medium text-gray-700 mb-2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholderType={t('Company name')}
              value={exp.company}
              errorMessage={errors.company}
              onChange={(e) => handleChange('company', e.target.value)}
              type="text"
            />
          </div>

          <div className="lg:col-span-6 col-span-12">
            <DatePicker
              label={t("Start Work Date")}
              name="from_date"
              onChange={(e) => handleChange("from_date", new Date(e.target.value).toISOString())}
              className={`block text-sm font-medium text-gray-700 mb-2 ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                }`}
              value={exp.from_date!}
              errorsMessage={errors.from_date}
            />
          </div>
          <div className="lg:col-span-6 col-span-12">
            <DatePicker
              label={t("End Work Date")}
              name="to_date"
              disabled={exp.is_working_now}
              onChange={(e) => handleChange("to_date", new Date(e.target.value).toISOString())}
              className={`block text-sm font-medium text-gray-700 mb-2 ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"
                } ${exp.is_working_now ? "opacity-50 cursor-not-allowed" : ""}`}
              value={exp.to_date!}
              errorsMessage={errors.to_date}
            />
          </div>

          <div className="col-span-12 flex items-center space-x-4">
            <CheckboxAdvanced
              label={t("I currently work here")}
              name="present"
              size="sm"
              labelClassName={`pl-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}
              checked={exp.is_working_now}
              onChange={(checked: boolean) => handleCheckWorking("is_working_now", checked)} />
          </div>

          <div className="lg:col-span-6 col-span-12">
            <Select
              label={t("Country")}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              name="country"
              disabled={exp.is_remote}
              onChange={(e) => handleChangeCountry(Number(e.target.value))}
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"} ${exp.is_remote ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed") : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")}`}
              value={exp.country_id || 0}
              errorMessage={errors.country_id}
              oneValue={<>
                {countries?.map((country: ICountry) => {
                  const name = getName(country, lang!);
                  return (
                    <option key={country.id} value={country.id}>
                      {name || t("Choose")}
                    </option>
                  );
                })}
              </>} />
          </div>

          <div className="lg:col-span-6 col-span-12">
            <Select
              disabled={exp.is_remote}
              labelClassname="block text-sm font-medium text-gray-700 mb-2"
              label={t("City")}
              onChange={(e) => handleChangeCity(Number(e.target.value))}
              errorMessage={errors.city_id}
              value={exp.city_id || 0}
              className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"} ${exp.is_remote ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed") : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")}`}
              oneValue={<>
                {governs?.map((gov: ICountry) => {
                  const name = getName(gov, lang!);
                  return (
                    <option key={gov.id} value={gov.id}>
                      {name || t("Choose")}
                    </option>
                  );
                })}
              </>} />
          </div>

          <div>
            <CheckboxAdvanced
              label={t("Remote")}
              name="is_remote"
              size="sm"
              labelClassName={`pl-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}
              checked={exp.is_remote}
              onChange={(checked: boolean) => handleRemoteChange(checked)} />
          </div>


          <div className="col-span-12 mb-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('Description')}</label>
            <textarea
              value={exp.job_description}
              onChange={(e) => handleChange('job_description', e.target.value)}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              placeholder={t('Describe your job role and responsibilities...')}
            />
          </div>

          <div className="col-span-12 flex justify-end">
            <Button
              onClick={addExperience}
              disabled={loading}
              className={`px-3 py-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg ${isDark ? "bg-sky-500 text-white" : "bg-sky-600 text-white"
                }`}
              buttonContent={
                <div className="flex items-center gap-2">
                  {loading ? (
                    <ClipLoader size={20} color="#ffffff" />
                  ) : expId > 0 ? (
                    <Edit size={20} />
                  ) : (
                    <PlusCircle size={20} />
                  )}
                  <span className="font-bold tracking-wide">
                    {expId > 0 ? t("Update") : t("Add")}
                  </span>
                </div>
              }
            />
          </div>
        </div>
        {/* Experience Cards Section */}
        {experience?.length! > 0 && (
          <div className="mt-12 space-y-6 pb-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {experience?.map((item: IProfileExp) => (
                <div
                  key={item.id}
                  className={`relative overflow-hidden rounded-3xl border backdrop-blur-sm transition-all duration-500 group hover:scale-[1.02] ${isDark
                    ? 'bg-gradient-to-br from-slate-800/90 to-slate-900/90 border-slate-700/50 shadow-2xl shadow-slate-900/50 hover:shadow-sky-500/10'
                    : 'bg-white/80 border-slate-200/60 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-sky-200/60'
                    }`}
                >

                  {/* Accent Border */}

                  <div className="relative p-7">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex flex-col space-y-3">
                        {/* Job Title */}
                        {item.job_title_name === '' ? null : (
                          <div>
                            <h4 className="font-bold bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent text-xl tracking-tight line-clamp-1 group-hover:from-sky-500 group-hover:via-blue-500 group-hover:to-indigo-500 transition-all duration-300">
                              {item.job_title_name}
                            </h4>
                          </div>
                        )}
                        {item.jobTitle_id === 0 ? null : (
                          <div>
                            <h4 className="font-bold bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent text-xl tracking-tight line-clamp-1 group-hover:from-sky-500 group-hover:via-blue-500 group-hover:to-indigo-500 transition-all duration-300">
                              {lang === 'ar' ? item.jobTitle_ar_name : item.jobTitle_en_name}
                            </h4>
                          </div>
                        )}

                        {/* Company */}
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-sky-400' : 'bg-sky-500'}`}></div>
                          <p className={`font-semibold text-base ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                            {item.company}
                          </p>
                        </div>

                        {/* Date Range */}
                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${isDark ? 'bg-slate-700/50 text-slate-300' : 'bg-slate-100/80 text-slate-600'
                          } transition-colors duration-300`}>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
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
                            {item.to_date === null ? t('present') : formatDate(item.to_date)}
                          </span>
                        </div>

                        {/* Remote Badge */}
                        <div className="flex items-center">
                          <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Location")}:</span>
                          {item.is_remote ? (
                            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-green-500/10 border border-emerald-500/20 backdrop-blur-sm">
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                                {t('Remote')}
                              </span>
                            </div>
                          ) : <div>
                            <p className={`text-lg font-medium break-words ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                              {lang === 'ar'
                                ? `${item.city_ar_name || ""}${item.city_ar_name ? ", " : ""}${item.country_ar_name || ""}`
                                : `${item.city_en_name || ""}${item.city_en_name ? ", " : ""}${item.country_en_name || ""}`}
                            </p>
                          </div>}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className={`flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0 ${lang === 'ar' ? 'translate-x-2' : '-translate-x-2'}`}>
                        <Button
                          onClick={() => handleEdit(item.id!)}
                          className={`p-2.5 rounded-xl transition-all duration-300 hover:rotate-6 active:scale-90 shadow-md ${isDark
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            : 'bg-blue-50 text-blue-600 border border-blue-200'
                            }`}
                          btnTitle={t('edit')}
                          buttonContent={<Edit size={18} />}
                        />
                        <Button
                          onClick={() => item.id && handleDelete(item.id)}
                          className={`p-2.5 rounded-xl transition-all duration-300 hover:-rotate-6 active:scale-90 shadow-md ${isDark
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : 'bg-red-50 text-red-600 border border-red-200'
                            }`}
                          btnTitle={t('delete')}
                          buttonContent={<Trash2 size={18} />}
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

export default AddUserExp;
