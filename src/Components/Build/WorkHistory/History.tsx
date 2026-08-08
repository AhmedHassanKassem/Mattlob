import { useNavigate } from "react-router-dom"
import Button from "../../../Containers/Button"
import Input from "../../../Containers/Input"
import Select from "../../../Containers/Select"
import SideBar from "../../../Containers/SideBar"
import CheckboxAdvanced from "../../../Containers/AnimateChekbox"
import TemplatePreview, { sampleResume } from "../ChooseTemplate/TemplatePreview"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Eye, LogOut, Pen, Trash2, X } from "lucide-react"
import { toast } from "react-toastify"
import { ICountry, ICVData, IExperience, IJobTiltes, IResume } from "../../../Interfaces/interface"
import { axiosInst } from "../../../axios/axios"
import { useDispatch, useSelector } from "react-redux"
import { AppDispatch, RootState } from "../../../Redux/store"
import { clearFoundUser } from "../../../Redux/Slices/userSlice"
import { t } from "i18next"
import RadioButton from "../../../Containers/Radiobutton"
import Volunteers from "../Volunteers/Volunteers"
import { BounceLoader } from "react-spinners"
import { removeCookie } from "../../../Utils/cookies"
import MattlobSpinner from "../../../Containers/MattlobSpinners"
import DeleteModal from "../../../Containers/DeleteModal"
import PService from "../PublicService.tsx/PService"
import { getErrorMessage, logError, safeJsonParse } from "../../../Utils/errors"

const History = () => {
  const navigate = useNavigate();
  const token = useSelector((state: RootState) => state.token.token)
  const [tempId, setTempId] = useState(0);
  const [showPreview, setShowPreview] = useState(false)
  const resumeColor = useSelector((state: RootState) => state.resumeColor.resumeColor)
  const lang = useSelector((state: RootState) => state.resumeLang.resumeLang)
  const [expId, setExpId] = useState(0);
  const [villages, setVillages] = useState<ICountry[]>([])
  const [jobTitles, setJobTitles] = useState<IJobTiltes[]>([])
  const [showJobTitles, setShowJobTitles] = useState(false)
  const [deleteModal, setDeleteModal] = useState(false);
  const [workTo, setWorkTo] = useState("");
  const [selectedTab, setSelectedTab] = useState("exprience");
  const [countries, setCountries] = useState<ICountry[]>([])
  const [governs, setGoverns] = useState<ICountry[]>([])
  const [provinces, setProvinces] = useState<ICountry[]>([])
  const [loadingJobTitle, setLoadingJobTitle] = useState(false)
  const workMonth = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const workYears = Array.from({ length: 2025 - 1990 + 1 }, (_, i) => 1990 + i);
  const [errors, setErrors] = useState<Partial<Record<keyof IExperience, string>>>({});
  const dispatch: AppDispatch = useDispatch()
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const [loading, setLoading] = useState(false);
  const getName = (obj: any, lang: string) => {
    return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || '';
  };

  const [expr, setExpr] = useState<IExperience>(() => ({
    role: {},
    company: '',
    from_year: '',
    to_year: workTo,
    from_month: '',
    to_month: '',
    address_info: '',
    remote: false,
    employmentType: "full_time",
    present: false,
    details: '',
    country: {},
    city: {},
    province: {},
    village: {},
  }));
  const [resumeData, setResumeData] = useState<IResume>(() => ({
    work_History: []
  }));
  const employmentOptions = [
    { value: "Full-time", label: "Full-time" },
    { value: "Part-time", label: "Part-time" },
    { value: "Contract / Temporary", label: "Contract / Temporary" },
    { value: "Freelance / Self-Employed", label: "Freelance / Self-Employed" },
    { value: "Remote / Work from Home", label: "Remote / Work from Home" },
    { value: "Traineeship", label: "Traineeship" },
    { value: "Flexible / Flextime", label: "Flexible / Flextime" },
  ];

  const handleExprChange = (field: keyof IExperience, value: any) => {
    setExpr((prev) => ({
      ...prev,
      [field]: value,
    }));

  };
  const handleCheckRemote = (name: keyof IExperience, checked: boolean) => {
    setExpr(prev => ({
      ...prev,
      [name]: checked,
      ...(name === "remote" && {
        country: {}, // مسح الدولة
        govern: {},  // مسح المحافظة
        city: {},    // مسح المدينة
        village: {}, // مسح القرية
        address: "",   // مسح أي عنوان
        remote: checked ? true : false, // label جديد يظهر "عن بعد"
      }),
      ...(name === "present" && {
        to_year: checked ? t("Present") : "",
        to_month: checked ? t("Present") : "",
      }),
    }));

    if (name === "present") setWorkTo(checked ? t("Present") : "");
  };

  const toArabicNumbers = (input: string | number) => {
    const enToArMap: Record<string, string> = {
      "0": "٠",
      "1": "١",
      "2": "٢",
      "3": "٣",
      "4": "٤",
      "5": "٥",
      "6": "٦",
      "7": "٧",
      "8": "٨",
      "9": "٩"
    };

    return input
      .toString()
      .replace(/[0-9]/g, (d) => enToArMap[d]);
  };

  const handleChangeCity = async (field: keyof IExperience, value: number) => {
    const findCity = governs.find((city) => city.id === value);
    await getProvinces(value);
    setExpr(prev => {
      const updatedExpr = { ...prev, [field]: findCity };
      setResumeData((prevResume) => {
        const updatedResume = {
          ...prevResume,
          work_History: prevResume.work_History?.map(exp =>
            exp.id == expId ? updatedExpr : exp
          ),
        };
        localStorage.setItem("resumeData", JSON.stringify(updatedResume));
        return updatedResume;
      });
      return updatedExpr;
    });
  };
  useEffect(() => {
    getCountries();
  }, []);
  const mapResumeToICVData = (): ICVData => {
    const tempId = Number(localStorage.getItem('tempId'))
    return {
      temp_id: tempId, // dynamic if needed
      heading: JSON.stringify({
        summary: resumeData.summary || '',
        email: resumeData.email || '',
        phone: resumeData.phone || '',
        dob: resumeData.birth_date || '',
        marital_status: resumeData.marital_status || '',
        military_status: resumeData.military_status || '',
        country: resumeData.country || '',
        city: resumeData.city || '',
        name: `${resumeData.full_name || ''}`.trim()
      }),
      work_History: JSON.stringify(resumeData.work_History || []),
      volunteers: JSON.stringify(resumeData.volunteers || []),
      public_service: JSON.stringify(resumeData.public_service || []),
      courses: JSON.stringify(resumeData.courses || []),
      education: JSON.stringify(resumeData.education || []),
      languages: JSON.stringify(resumeData.languages || []),

    };
  };
  const handleNext = async () => {
    setLoading(true)
    if (resumeData.work_History?.length === 0) {
      toast.warn(t("Please add at least one experience"))
      setLoading(false)
    } else {
      const res = await axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData(), {
        headers: {
          'Content-Type': `application/json`,
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.status === 200) {
        navigate('/build-resume/add-skills')
      }
    }
  };
  const handleChangeProvince = async (field: keyof IExperience, value: number) => {
    const findProv = provinces.find((prov) => prov.id === value);
    await getVillages(findProv?.id!);
    setExpr(prev => {
      const updatedExpr = { ...prev, [field]: findProv };
      setResumeData((prevResume) => {
        const updatedResume = {
          ...prevResume,
          work_History: prevResume.work_History?.map(exp =>
            exp.id == expId ? updatedExpr : exp
          ),
        };
        localStorage.setItem("resumeData", JSON.stringify(updatedResume));
        return updatedResume;
      });
      return updatedExpr;
    });
  };

  const handleChangeVillage = (field: keyof IExperience, value: number) => {
    const findVillage = villages.find((vil) => vil.id === value);
    setExpr(prev => {
      const updatedExpr = { ...prev, [field]: findVillage };
      setResumeData((prevResume) => {
        const updatedResume = {
          ...prevResume,
          work_History: prevResume.work_History?.map(exp =>
            exp.id == expId ? updatedExpr : exp
          ),
        };
        localStorage.setItem("resumeData", JSON.stringify(updatedResume));
        return updatedResume;
      });
      return updatedExpr;
    });
  };


  useEffect(() => {
    const expErrors: Partial<Record<keyof IExperience, string>> = {};

    const requiredFields: (keyof IExperience)[] =
      ["role", "company", "address_info", "city", "country",
        "province", "village", "from_month", "to_month", "from_year", "to_year"]

    requiredFields.forEach((key) => {
      const value = expr[key];
      let isEmpty = false;

      if (
        value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "") ||
        (typeof value === "object" && value !== null && Object.keys(value).length === 0)
      ) {
        isEmpty = true;
      }
      const skipValidation =
        (key === "city" || key === "country" || key === "province" || key === "village" || key === "address_info") && expr.remote;

      if (isEmpty && !skipValidation) {
        expErrors[key] = t("Required");
      }
    });

    if (expr.from_year && expr.to_year && Number(expr.from_year) > Number(expr.to_year)) {
      expErrors.from_year = t("Start date cannot be after end date");
    }

    setErrors(expErrors);
  }, [expr, t]);
  const addExperience = () => {
    try {
      const newErrors = validateExperience(expr);
      setErrors(newErrors);

      if (Object.keys(newErrors).length > 0) return;

      const currentExp = resumeData.work_History || [];

      const isDefaultOnly =
        currentExp.length === 2 &&
        currentExp.every((exp) =>
          sampleResume.resume?.work_History?.some(
            (sample) =>
              JSON.stringify({ ...sample, id: undefined }) ===
              JSON.stringify({ ...exp, id: undefined })
          )
        );

      const cleanedExperience = isDefaultOnly ? [] : currentExp;

      let updatedExperience;

      if (expId > 0) {
        updatedExperience = cleanedExperience.map((item) =>
          item.id == expId ? { ...expr, id: expId, to_year: expr.present ? t("Present") : expr.to_year } : item
        );
      } else {
        const maxId = cleanedExperience.reduce(
          (max, exp) => (exp.id && exp.id > max ? exp.id : max),
          0
        );

        updatedExperience = [
          ...cleanedExperience,
          { ...expr, id: maxId + 1, to_year: expr.present ? t("Present") : expr.to_year },
        ];
      }

      setResumeData((prev) => {
        const updated = { ...prev, work_History: updatedExperience };
        localStorage.setItem("resumeData", JSON.stringify(updated));
        return updated;
      });

      // 🔄 reset
      setExpr({
        role: {},
        company: "",
        from_year: "",
        to_year: "",
        from_month: "",
        to_month: "",
        address_info: "",
        remote: false,
        employmentType: "Full-time",
        present: false,
        details: "",
        country: {},
        city: {},
        province: {},
        village: {},
      });
      expId > 0 ? toast.success(t("Experience updated successfully")) : toast.success(t("Experience added successfully"));
      setCountries([]);
      setProvinces([]);
      setGoverns([]);
      setVillages([]);
      setExpId(0);
      getCountries();
    } catch (error) {
      logError('History.addExperience', error);
      toast.error(getErrorMessage(error, t("Failed to save experience")));
    } finally {
      setLoading(false);
    }
  };
  const validateExperience = (expr: IExperience) => {
    const errors: Partial<Record<keyof IExperience, string>> = {};

    const requiredFields: (keyof IExperience)[] = [
      "role",
      "company",
      "from_month",
      "to_month",
      "from_year",
      "to_year",
      "address_info",
      "city",
      "country",
      "province",
      "village",
    ];

    requiredFields.forEach((key) => {
      const value = expr[key];

      const isEmpty =
        value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "") ||
        (typeof value === "object" &&
          value !== null &&
          Object.keys(value).length === 0);

      const skipValidation =
        expr.remote &&
        ["city", "country", "province", "village", "address_info"].includes(
          key as string
        );

      if (isEmpty && !skipValidation) {
        errors[key] = t("Required");
      }
    });

    // ⏱ Date validation
    if (
      expr.from_year &&
      expr.to_year &&
      Number(expr.from_year) > Number(expr.to_year)
    ) {
      errors.from_year = t("Start date cannot be after end date");
    }

    if (
      expr.from_year === expr.to_year &&
      expr.from_month &&
      expr.to_month &&
      Number(expr.from_month) > Number(expr.to_month)
    ) {
      errors.from_month = t("Start month cannot be after end month");
    }

    if (
      expr.from_year === expr.to_year &&
      expr.from_month === expr.to_month
    ) {
      errors.from_month = t("Start month cannot equal end month");
    }

    return errors;
  };


  const getExpById = async (expId: number) => {
    setLoading(true)
    setExpId(expId)
    getCountries()
    const findExp: IExperience = resumeData.work_History?.find((exp: IExperience) => exp.id == expId)!
    await getGoverns(findExp.country.id!)
    await getProvinces(findExp.city.id!)
    await getVillages(findExp.province.id!)
    if (findExp) {
      setExpr({
        role: findExp.role,
        company: findExp.company,
        from_year: findExp.from_year,
        to_year: findExp.to_year,
        from_month: findExp.from_month,
        to_month: findExp.to_month,
        address_info: findExp.address_info,
        remote: findExp.remote,
        employmentType: findExp.employmentType,
        present: findExp.present,
        details: findExp.details,
        country: findExp.country,
        city: findExp.city,
        province: findExp.province,
        village: findExp.village,
      })
      setLoading(false)
    }
  }
  const deleteExp = (expId: number) => {
    setResumeData((prev) => {
      const updated = {
        ...prev,
        work_History: prev.work_History?.filter((exp) => exp.id != expId),
      };
      localStorage.setItem("resumeData", JSON.stringify(updated));
      return updated;
    });
    setExpId(0)
    toast.success(t("Experience deleted successfully"));
    setDeleteModal(false);
  };


  useEffect(() => {

    const myTempId = safeJsonParse<number>(localStorage.getItem('tempId'), 0, 'History.tempId');
    const storedResume = safeJsonParse<IResume | null>(localStorage.getItem('resumeData'), null, 'History.resumeData')
    if (myTempId)
      setTempId(myTempId)
    if (storedResume)
      setResumeData(storedResume)
  }, []);

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`);
      setGoverns(res.data.data || []);
    } catch (err) {
      logError('History.getGoverns', err);
      setGoverns([]);
    }
  };

  const getCountries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllCountries')
      setCountries(res.data.data || [])
    } catch (err) {
      logError('History.getCountries', err)
      setCountries([])
      toast.error(getErrorMessage(err, t("Failed to load countries")))
    }
  }
  const getProvinces = async (cityId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllMarkazByCityId?cityId=${cityId}`);
      setProvinces(res.data.data || []);
    } catch (err) {
      logError('History.getProvinces', err);
      setProvinces([]);
    }
  };

  const getVillages = async (provId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllVillageByProvinceId?provinceId=${provId}`);
      setVillages(res.data.data || []);
    } catch (err) {
      logError('History.getVillages', err);
      setVillages([]);
    }
  };
  const handleChangeCountry = async (field: keyof IExperience, value: number) => {
    let selectedField;

    if (field === 'country') {
      selectedField = countries.find((country: ICountry) => country.id === value);
    } else if (field === 'city') {
      selectedField = governs.find((gov: ICountry) => gov.id === value);
    }

    // تحديث الـ state
    const updatedEdu = {
      ...expr,
      [field]: selectedField || '', // fallback لو مش موجود
    };
    setExpr(updatedEdu);

    // جلب المحافظات بس لو غيرنا الدولة
    if (field === 'country') {
      await getGoverns(value || 0);
    }
  };


  const handleLogout = () => {
    removeCookie('token')
    dispatch(clearFoundUser());
    navigate('/login')
  }



  const handleJobTitle = async (value: any) => {
    if (!value) return;
    setLoadingJobTitle(true)
    try {
      const res = await axiosInst.get(`/api/Common/GetDescriptionByJobTitleId?id=${value.id}`);
      const details = res.status === 200 ? getName(res.data.data, lang!) || "" : "";
      console.log(details);

      const updatedResume: IExperience = {
        ...expr,
        role: value,
        details,   // حدث details و role مرة واحدة
      };

      setExpr(updatedResume);
      setShowJobTitles(false);
    } catch (error) {
      logError('History.handleJobTitle', error);
      toast.error(getErrorMessage(error, t("Failed to load job description")));
    } finally {
      setLoadingJobTitle(false)
    }
  };


  const getJobTitles = async (search: string) => {
    setLoadingJobTitle(true)
    try {
      const res = await axiosInst.post(`/api/Common/SearchJobTitles`, { name: search });
      if (res.data.data.length > 0) {
        setJobTitles(res.data.data)
        setShowJobTitles(true)
      } else {
        setShowJobTitles(false)
      }
    } catch (error) {
      logError('History.getJobTitles', error)
      setJobTitles([])
      setShowJobTitles(false)
    } finally {
      setLoadingJobTitle(false)
    }

  }
  const handleTitleChange = (field: keyof IExperience, value: any) => {
    if (field === "role") {
      getJobTitles(value);
      setShowJobTitles(true);

      const updatedResume = {
        ...expr,
        role: {
          ...expr.role,
          en_name: value,
          ar_name: value,
        }
      };

      setExpr(updatedResume);
      return;
    }

    const updatedResume = {
      ...expr,
      [field]: value,
    };

    setExpr(updatedResume);
  };




  return (
    <div className={`min-h-screen relative w-full transition-colors duration-300 ${isDark ? "bg-gray-900 text-white" : "bg-gray-50 text-black"}`}>
      {deleteModal && (
        <DeleteModal
          onConfirm={() => deleteExp(expId)}
          onCancel={() => setDeleteModal(false)} isOpen={true} />
      )}
      {loading &&
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-100'>
          <MattlobSpinner variant="orbit" size="md" color="white" />
        </div>}
      <div className="grid grid-cols-12 h-full">
        <div className="col-span-2">
          <SideBar />
        </div>
        <div className="lg:col-span-10 col-span-12 p-10">
          {loadingJobTitle ? <div className="fixed inset-0 flex justify-center items-center backdrop-blur-sm">
            <BounceLoader color="#0084d1" /></div> : null}
          <div className="flex justify-between">
            {/* Tabs */}
            <div
              className={`flex mb-10 gap-5 items-center w-full text-sm font-medium text-center ${isDark ? "text-gray-300" : "text-gray-500"
                }`}
            >
              <div>
                <a
                  onClick={() => setSelectedTab("exprience")}
                  className={`inline-block cursor-pointer lg:px-10 px-5 py-2 rounded-md ${selectedTab == "exprience"
                    ? isDark
                      ? "bg-gray-700 text-white shadow-md"
                      : "bg-sky-700 shadow-md text-white"
                    : isDark
                      ? "text-gray-300 hover:text-white hover:bg-gray-800"
                      : "text-sky-700  bg-sky-200 hover:shadow-lg"
                    } transition-all duration-500`}
                >
                  {t("Experience")}
                </a>
              </div>

              <div>
                <a
                  onClick={() => setSelectedTab("volunteers")}
                  className={`inline-block cursor-pointer lg:px-10 px-5 py-2 rounded-md ${selectedTab == "volunteers"
                    ? isDark
                      ? "bg-gray-700 text-white shadow-md"
                      : "bg-sky-700 shadow-md text-white"
                    : isDark
                      ? "text-gray-300 hover:text-white hover:bg-gray-800"
                      : "text-sky-700  bg-sky-200 hover:shadow-lg"
                    } transition-all duration-500`}
                >
                  {t("volunteers")}
                </a>
              </div>
              {resumeData.gender == t('Female') && <div>
                <a
                  onClick={() => setSelectedTab("public")}
                  className={`inline-block cursor-pointer lg:px-10 px-5 py-2 rounded-md ${selectedTab == "public"
                    ? isDark
                      ? "bg-gray-700 text-white shadow-md"
                      : "bg-sky-700 shadow-md text-white"
                    : isDark
                      ? "text-gray-300 hover:text-white hover:bg-gray-800"
                      : "text-sky-700  bg-sky-200 hover:shadow-lg"
                    } transition-all duration-500`}
                >
                  {t("Public Service")}
                </a>
              </div>}
            </div>

            {/* Logout Button */}
            <div>
              <Button
                onClick={handleLogout}
                buttonContent={
                  <div
                    className={`flex gap-1 text-sm p-2 w-24 shadow-md transition-all transform hover:shadow-lg duration-500 rounded-md ${isDark
                      ? "text-sky-400 bg-gray-800 border border-gray-700"
                      : "text-[#0069a8] bg-white-300"
                      }`}
                  >
                    <LogOut size={18} />
                    <p>{t("signOut")}</p>
                  </div>
                }
              />
            </div>
          </div>
          {selectedTab === "exprience" ? <><div className="mb-2">
            <h1 className={`lg:text-4xl font-bold mb-1 lg:w-full w-45 ${isDark ? "text-white" : "text-sky-700"}`}>
              {t("Tell us about your most recent job")}</h1>
            <p className={`${isDark ? "text-gray-300" : "text-gray-600 text-sky-700"} lg:text-sm text-xs lg:w-full w-45`}>
              {t("We’ll start there and work backward.")}</p>
            <p className="text-xs text-red-500 pt-6">{t("* these fields are mandatory")}</p>
          </div>

            <form className="grid grid-cols-12 gap-4">
              <div className="lg:col-span-6 col-span-12 relative">
                <Input
                  className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                   ${isDark
                      ? "border-gray-700 bg-gray-800 text-white"
                      : "border-gray-300 bg-white text-black"
                    }`}
                  onChange={(e) => handleTitleChange("role", e.target.value)}
                  errorMessage={errors.role}
                  value={getName(expr.role, lang!)}
                  label={t("Job title")}
                  name="role"
                />
                {showJobTitles ? (
                  <div
                    className={`absolute top-full left-0 z-10 w-full rounded-md mt-1 max-h-60 overflow-y-auto shadow-md ${isDark ? "bg-gray-800 text-white" : "bg-white text-black"
                      }`}
                  >
                    {jobTitles?.map((job: IJobTiltes, index: number) => {
                      return (
                        <div key={index}>
                          <p
                            className={`p-2 cursor-pointer text-base ${isDark ? "hover:bg-gray-700" : "hover:bg-sky-200"
                              }`}
                            onClick={() => handleJobTitle(job!)}
                          >

                            {getName(job, lang!)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              <div className="lg:col-span-6 col-span-12">
                <Input
                  label={t("Company")}
                  className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`}
                  value={expr.company}
                  onChange={(e) => handleExprChange('company', e.target.value)}
                  errorMessage={errors.company} />
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`}
                  forSelect={t("Month")}
                  label={t("Start Work Date")}
                  oneValue={<>
                    {workMonth.map((month, index) => (
                      <option key={index} value={month}>
                        {lang === 'ar' ? toArabicNumbers(month) : month}
                      </option>
                    ))}
                  </>}
                  value={expr.from_month}
                  onChange={(e) => handleExprChange('from_month', e.target.value)} />
                <div><p className="text-sm text-red-500">{errors.from_year}</p></div>
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`}
                  forSelect={t("Year")}
                  oneValue={<>
                    {workYears.map((year, index) => (
                      <option key={index} value={year}>
                        {lang === 'ar' ? toArabicNumbers(year) : year}
                      </option>
                    ))}
                  </>}
                  value={expr.from_year}
                  onChange={(e) => handleExprChange('from_year', e.target.value)} />
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  forSelect={t("Month")}
                  disabled={expr.present}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.present
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                    `}

                  oneValue={<>
                    {workMonth.map((month, index) => (
                      <option key={index} value={month}>
                        {lang === 'ar' ? toArabicNumbers(month) : month}
                      </option>
                    ))}
                  </>}
                  value={expr.to_month}
                  onChange={(e) => handleExprChange('to_month', e.target.value)}
                  label={t("End Work Date")} />
                <div><p className="text-sm text-red-500">{errors.to_year}</p></div>
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  forSelect={t("Year")}
                  disabled={expr.present}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.present
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `}
                  oneValue={<>
                    {workYears.map((year, index) => (
                      <option key={index} value={year}>
                        {lang === 'ar' ? toArabicNumbers(year) : year}
                      </option>
                    ))}
                  </>}
                  value={expr.to_year}
                  onChange={(e) => handleExprChange('to_year', e.target.value)} />
              </div>

              <div className="col-span-12 flex justify-start">
                <CheckboxAdvanced
                  label={t("I currently work here")}
                  name="present"
                  size="sm"
                  labelClassName={`pl-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}
                  checked={expr.present}
                  onChange={(checked: boolean) => handleCheckRemote("present", checked)} />
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  label={t("Country")}
                  name="country"
                  disabled={expr.remote}
                  onChange={(e) => handleChangeCountry("country", Number(e.target.value))}
                  errorMessage={errors.country}
                  value={expr.country?.id || 0}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.remote
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `} oneValue={<>
                    {countries?.map((country: ICountry) => {
                      const key = `${lang}_name` as keyof ICountry;
                      const name = country[key]?.toString();

                      return (
                        <option key={country.id} value={country.id}>
                          {name
                            ? name.charAt(0).toUpperCase() + name?.slice(1)
                            : t("Choose")}
                        </option>
                      );
                    })}
                  </>} />
              </div>

              <div className="lg:col-span-3 col-span-6">
                <Select
                  disabled={expr.remote}
                  label={t("City")}
                  onChange={(e) => handleChangeCity("city", Number(e.target.value))}
                  errorMessage={errors.city}
                  value={expr.city?.id || 0}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.remote
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `} oneValue={<>
                    {governs?.map((gov: ICountry) => {
                      const key = `${lang}_name` as keyof ICountry;
                      const name = gov[key]?.toString();

                      return (
                        <option key={gov.id} value={gov.id}>
                          {name
                            ? name.charAt(0).toUpperCase() + name?.slice(1)
                            : t("Choose")}
                        </option>
                      );
                    })}
                  </>} />
              </div>
              <div className="lg:col-span-3 col-span-12">
                <Select
                  disabled={expr.remote}
                  label={t("Province")}
                  onChange={(e) => handleChangeProvince("province", Number(e.target.value))}
                  errorMessage={errors.province}
                  oneValue={
                    <>
                      {provinces?.map((prov: ICountry) => {
                        const key = `${lang}_name` as keyof ICountry;
                        const name = prov[key]?.toString();

                        return (
                          <option key={prov.id} value={prov.id}>
                            {name
                              ? name.charAt(0).toUpperCase() + name?.slice(1)
                              : ""}
                          </option>
                        );
                      })}
                    </>
                  }
                  value={expr.province?.id}

                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.remote
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `}
                />
              </div>
              <div className="lg:col-span-3 col-span-12">
                <Select
                  disabled={expr.remote}
                  label={t("Village")}
                  onChange={(e) => handleChangeVillage("village", Number(e.target.value))}
                  errorMessage={errors.village}
                  oneValue={
                    <>
                      {villages?.map((vill: ICountry) => {
                        const key = `${lang}_name` as keyof ICountry;
                        const name = vill[key]?.toString();

                        return (
                          <option key={vill.id} value={vill.id}>
                            {name
                              ? name.charAt(0).toUpperCase() + name?.slice(1)
                              : ""}
                          </option>
                        );
                      })}
                    </>
                  }
                  value={expr.village?.id}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.remote
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `}
                />
              </div>
              <div className="lg:col-span-3 col-span-12">
                <Input
                  disabled={expr.remote}
                  className={`
                  w-full border rounded px-3 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                  ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}
                  ${expr.remote
                      ? (isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 cursor-not-allowed")
                      : (isDark ? "bg-gray-800 text-white" : "bg-white text-black")
                    }
                  `}
                  label={t("Additional address info")}
                  onChange={(e) => handleExprChange("address_info", e.target.value)}
                  errorMessage={errors.address_info}
                  value={expr.address_info}
                />
              </div>
              <div className="col-span-12 items-center">
                <CheckboxAdvanced
                  label={t("Remote")}
                  name="remote"
                  size="sm"
                  labelClassName={`px-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}
                  checked={expr.remote}
                  onChange={(checked: boolean) => handleCheckRemote("remote", checked)} />
                <p className={`${isDark ? "text-gray-300" : "text-black"}`}>{errors.remote}</p>
              </div>

              <div className="col-span-12">
                <h1 className="text-lg font-semibold">
                  {t("Employment type")}
                </h1>
              </div>

              <div className="col-span-12">
                <div className="grid grid-cols-12 ">

                  {employmentOptions.map((opt) => (
                    <div
                      key={opt.value}
                      className="col-span-12 lg:col-span-3 mb-5 w-full"
                    >
                      <RadioButton
                        name="employmentType"
                        value={opt.label}
                        label={t(opt.label)}
                        checked={expr.employmentType === opt.label}
                        onChange={(e) =>
                          setExpr((prev) => ({
                            ...prev,
                            employmentType: e.target.value,
                          }))
                        }
                      />
                    </div>
                  ))}

                </div>
              </div>

              <div className="col-span-12">
                <label htmlFor="desc" className={`block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}>{t("Description")}</label>
                <textarea
                  id="desc"
                  rows={4}
                  value={expr.details || ""}
                  onChange={(e) => handleExprChange('details', e.target.value)}
                  className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`} />
              </div>

              <div className="col-span-12 flex justify-end mb-10">
                <Button
                  onClick={addExperience}
                  title={expId == 0 ? t("Add") : t("Update")}
                  className={`rounded-full py-2 px-6 transition-all duration-300 ${isDark ? "bg-sky-600 hover:bg-sky-700 text-white" : "bg-sky-600 hover:bg-sky-700 text-white"}`} />
              </div>
            </form>
            {Array.isArray(resumeData?.work_History) &&
              resumeData?.work_History
                .filter((exp: IExperience) =>
                  !sampleResume.resume?.work_History?.some(
                    (sample) =>
                      JSON.stringify({ ...sample, id: undefined }) ===
                      JSON.stringify({ ...exp, id: undefined })
                  )
                )
                .map((exp: IExperience, index: number) => (
                  <div
                    key={index}
                    className={`w-full rounded-xl shadow-lg hover:shadow-xl mt-5 transition-all duration-300 mb-8 overflow-hidden group ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-100"}`}
                  >
                    <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

                    <div className="flex flex-col lg:flex-row justify-between p-6 items-start gap-6">
                      <div className="flex-1 space-y-4 w-full">
                        <div className="flex items-start sm:items-center gap-3 flex-wrap">
                          <div className="w-2 h-2 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#60a5fa" : "#3b82f6" }}></div>
                          <p className={`text-xl font-semibold group-hover:text-blue-600 transition-colors break-words ${isDark ? "text-gray-100" : "text-gray-900"}`}>
                            <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Role")}:</span>
                            {getName(exp.role, lang!)}
                          </p>
                        </div>

                        <div className="flex items-start sm:items-center gap-3 mx-0 sm:ml-5 flex-wrap">
                          <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                          <p className={`text-lg font-medium break-words ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                            <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Company")}:</span>
                            {exp.company}
                          </p>
                        </div>

                        <div className="flex items-start sm:items-center gap-3 ml-0 sm:ml-5 flex-wrap">
                          <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0"
                            style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                          <p className={`text-lg font-medium break-words ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                            <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Location")}:</span>
                            {exp.remote
                              ? t("Remote")
                              : `${exp.address_info || ''},
                              ${getName(exp.village, lang!)},
                              ${getName(exp.province, lang!)},
                              ${getName(exp.city, lang!)},
                              ${getName(exp.country, lang!)}`
                            }
                          </p>
                        </div>
                        <div className="flex items-start sm:items-center gap-3 mx-0 sm:ml-5 flex-wrap">
                          <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                          <p className={`text-lg font-medium break-words ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                            <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Employment type")}:</span>
                            {t(exp.employmentType)}
                          </p>
                        </div>
                        <div className="flex items-start sm:items-center gap-3 ml-0 sm:ml-5 flex-wrap">
                          <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                          <div className="flex flex-wrap items-start sm:items-center gap-4">
                            <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
                              <span className={`text-sm mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("From")}:</span>
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                {lang === 'ar' ? toArabicNumbers(exp.from_month) : exp.from_month}, {lang === 'ar' ? toArabicNumbers(exp.from_year) : exp.from_year}
                              </span>
                            </p>
                            <span className="text-gray-400 hidden sm:inline">{lang === "ar" ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}</span>

                            <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
                              <span className={`text-sm mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("To")}:</span>
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                {exp.to_year === "Present" || exp.to_month === "Present" ? t("present") : `${lang === 'ar' ? toArabicNumbers(exp.to_month) : exp.to_month}, ${lang === 'ar' ? toArabicNumbers(exp.to_year) : exp.to_year}`}
                              </span>
                            </p>
                          </div>
                        </div>

                        {exp.details && <div className="ml-0 sm:ml-5 mt-4">
                          <p className={`text-sm mb-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Description")}:</p>
                          <p className={`leading-relaxed p-4 rounded-lg border-l-4 text-sm break-words ${isDark ? "bg-gray-900 border-blue-400 text-gray-200" : "bg-gray-50 border-blue-200 text-gray-700"}`}>
                            {exp.details}
                          </p>
                        </div>}
                      </div>

                      <span className="flex gap-3 self-end sm:self-start flex-shrink-0">
                        <Button
                          btnContentClassname="hover:bg-red-50 rounded-lg transition-all duration-200"
                          onClick={() => { setExpId(exp.id!); setDeleteModal(true); }}
                          buttonContent={
                            <div className={`text-center w-full items-center border p-3 group/btn rounded-md 
                          ${isDark ? "border-red-700 bg-red-700 text-white" : "border-red-200 text-red-500 hover:border-red-300 hover:bg-red-50"}`}>
                              <Trash2
                                size={18}
                                className="group-hover/btn:scale-110 transition-transform text-center"
                              />
                            </div>
                          }
                        />
                        <Button
                          btnContentClassname="hover:bg-green-50 rounded-lg transition-all duration-200 group/btn"
                          onClick={() => getExpById(exp.id!)}
                          buttonContent={
                            <div className={`items-center border p-3 group/btn rounded-md ${isDark ? "border-green-700 bg-green-700 text-white" :
                              "border-green-200 text-green-500 hover:border-green-300 hover:bg-green-50"}`}>
                              <Pen
                                size={18}
                                className="group-hover/btn:scale-110 transition-transform"
                              />
                            </div>
                          }
                        />
                      </span>
                    </div>
                  </div>
                ))}


          </> : selectedTab === "volunteers" ? <Volunteers resumeData={resumeData} setResumeData={setResumeData} /> : <PService resumeData={resumeData} setResumeData={setResumeData} />}



        </div>

        {showPreview ? (
          <div
            onClick={() => setShowPreview(!showPreview)}
            className="fixed inset-0 bg-gray-900/75 z-50 flex justify-center animate__animated animate__fadeIn"
          >

            <div className={`lg:scale-100 scale-60 w-180 mt-4 animate__animated animate__fadeInUp max-h-180 rounded-xl ${isDark ? "bg-gray-800" : "bg-white"}`} onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-end p-5">
                <X className={`${isDark ? "text-sky-400" : "text-sky-700"} hover:text-red-500`} onClick={() => setShowPreview(!showPreview)} />
              </div>
              <div mirror-id="modal-preview-container" className="py-5 max-h-150 overflow-y-auto hide-scrollbar rounded flex justify-center">
                <TemplatePreview selectedTempId={tempId} resume={{ ...sampleResume.resume, ...resumeData }} color={resumeColor} scale={0.7} />
              </div>
            </div>
          </div>
        ) : null}



      </div>
      <div
        className={`fixed bottom-0 ${lang === 'ar' ? "left-0" : "right-0"} lg:w-[calc(100%-16.666%)] w-full p-2 shadow-md transition-colors duration-300 ${isDark ? "bg-gray-800 text-white" : "bg-white text-black"
          }`}
      >
        <div className="lg:px-8">

          <div className="flex justify-between  w-full">
            <Button
              className={`rounded-full p-4 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
                }`}
              onClick={() => navigate(-1)}
              btnTitle="Go Previous"
              buttonContent={
                <div className={`text-sm flex items-center justify-center w-20`}>
                  {lang === "ar" ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
                  <p className="text-sm">{t("Previous")}</p>
                </div>
              }
            />

            <Button
              onClick={() => setShowPreview(true)}
              btnTitle="Show Preview"
              className={`rounded-full p-2 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md  ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
                }`}
              buttonContent={<div className="flex items-center w-32 justify-center gap-1"><Eye /> <p className="text-sm">{t("Preview")}</p></div>}
            />
            <Button
              onClick={handleNext}
              btnTitle="Go Next"
              className={`rounded-full p-4 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
                }`}
              buttonContent={
                <div className={`text-sm flex items-center justify-center w-20`}>
                  <p className="text-sm">{t("Next")}</p>
                  {lang === "ar" ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
                </div>
              }
            />

          </div>
        </div>

      </div>
    </div>
  );
};

export default History;