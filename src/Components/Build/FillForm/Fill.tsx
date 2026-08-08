import { useNavigate } from "react-router-dom"
import Button from "../../../Containers/Button"
import Input from "../../../Containers/Input"
import SideBar from "../../../Containers/SideBar"
import { ChangeEvent, useEffect, useState } from "react"

import { ICountry, ICVData, IResume } from "../../../Interfaces/interface"
import { axiosInst } from "../../../axios/axios"
import Select from "../../../Containers/Select"
import { ChevronLeft, ChevronRight, Eye, LogOut, Trash2, X } from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { AppDispatch, RootState } from "../../../Redux/store"
import { toast } from "react-toastify"
import { clearFoundUser } from "../../../Redux/Slices/userSlice"
import { t } from "i18next"
import PhoneInput from 'react-phone-input-2';
import { removeCookie } from "../../../Utils/cookies"
import DatePicker from "../../../Containers/DatePicker"
import MattlobSpinner from "../../../Containers/MattlobSpinners"
import TemplatePreview, { sampleResume } from "../ChooseTemplate/TemplatePreview"
import { getErrorMessage, logError, safeJsonParse } from "../../../Utils/errors"
const Fill = () => {
  const navigate = useNavigate()
  const [tempId, setTempId] = useState(0)
  const [loading, setLoading] = useState(false)
  // const [isTempWithImg, setIsTempWithImg] = useState(false)
  const [countries, setCountries] = useState<ICountry[]>([])
  const [provinces, setProvinces] = useState<ICountry[]>([])
  const [governs, setGoverns] = useState<ICountry[]>([])
  const [villages, setVillages] = useState<ICountry[]>([])
  const resumeColor = useSelector((state: RootState) => state.resumeColor.resumeColor)
  const temps = useSelector((state: RootState) => state.tempImg.isResumeWithImg)
  const foundCv = useSelector((state: RootState) => state.foundCv.localStorageCv)
  // const [resumeImage, setResumeImage] = useState<IImage>();
  const [showPreview, setShowPreview] = useState(false)
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const lang = useSelector((state: RootState) => state.resumeLang.resumeLang)
  const [links, setLinks] = useState<string[]>([]);

  const handleAddLink = (updated: string[]) => {
    setResumeData(prev => {
      const updatedResume = { ...prev, personal_Links: updated };
      localStorage.setItem("resumeData", JSON.stringify(updatedResume));
      return updatedResume;
    });
  };

  const handleLinkChange = (index: number, value: string) => {
    const updated = [...links];
    updated[index] = value;
    setLinks(updated);
    handleAddLink(updated);
  };
  const dispatch: AppDispatch = useDispatch()
  const [resumeData, setResumeData] = useState<IResume>(() => ({
    full_name: "",
    last_name: "",
    city: {},
    country: {},
    province: {},
    village: {},
    address_info: "",
    birth_date: "",
    birth_place: '',
    nationality: '',
    marital_status: '',
    military_status: '',
    proficiency: '',
    phone: "",
    email: "",
    title: "",
    summary: "",
    certifications: [],
    languages: [],
    work_History: [],
    skills: [],
    personal_Links: [],
    education: [],
    // image: resumeImage
    image: {}
  }));
  const gender = ["Male", "Female"]




  // const formatFileSize = (bytes: number) => {
  //   if (bytes === 0) return '0 Bytes';
  //   const k = 1024;
  //   const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  //   const i = Math.floor(Math.log(bytes) / Math.log(k));
  //   return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  // };
  // const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (!file) return;

  //   const maxSizeInMB = 2;
  //   const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

  //   if (file.size > maxSizeInBytes) {
  //     alert(`Image is too large. Max size is ${formatFileSize(maxSizeInBytes)}, but your file is ${formatFileSize(file.size)}`);
  //     return;
  //   }

  //   const reader = new FileReader();
  //   reader.onloadend = () => {
  //     const base64 = reader.result?.toString().split(',')[1];

  //     setResumeImage({
  //       title: file.name,
  //       description: '',
  //       base64Image: base64,
  //       fileExtension: `.${file.name.split('.').pop() || 'webp'}`
  //     });

  //     const updatedResume = {
  //       ...resumeData,
  //       image: {
  //         title: file.name,
  //         description: '',
  //         base64Image: base64,
  //         fileExtension: `.${file.name.split('.').pop() || 'webp'}`
  //       }
  //     }
  //     setResumeData(updatedResume)
  //     localStorage.setItem("resumeData", JSON.stringify(updatedResume));
  //   };

  //   reader.readAsDataURL(file);
  // };

  const getCountries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllCountries');
      setCountries(res.data.data || []);
    } catch (err) {
      logError('Fill.getCountries', err);
      setCountries([]);
      toast.error(getErrorMessage(err, t("Failed to load countries")));
    }
  };

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`);
      const data = res.data.data || [];
      setGoverns(data);
      return data;
    } catch (err) {
      logError('Fill.getGoverns', err);
      setGoverns([]);
      return [];
    }
  };
  const getProvinces = async (cityId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllMarkazByCityId?cityId=${cityId}`);
      const data = res.data.data || [];
      setProvinces(data);
      return data;
    } catch (err) {
      logError('Fill.getProvinces', err);
      setProvinces([]);
      return [];
    }
  };
  const getVillages = async (provId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllVillageByProvinceId?provinceId=${provId}`);
      const data = res.data.data || [];
      setVillages(data);
      return data;
    } catch (err) {
      logError('Fill.getVillages', err);
      setVillages([]);
      return [];
    }
  };


  // ✅ لما تختار الدولة
  const handleChangeCountry = async (field: keyof IResume, value: number) => {
    const findCountry = countries.find((country: ICountry) => country.id === value);

    const updatedResume = {
      ...resumeData,
      [field]: findCountry,
    };

    await getGoverns(value || 0);
    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
    if (value > 0) {
      setErrors({
        ...errors,
        country: ""
      })
    }
  };

  useEffect(() => {
    const storedData = safeJsonParse<IResume | null>(localStorage.getItem("resumeData"), null, 'Fill.resumeData');

    if (storedData) {
      // If country is missing ID but has name, find it in countries list
      if (!storedData.country?.id && (storedData.country?.en_name || storedData.country?.ar_name)) {
        const match = countries.find(c =>
          (storedData.country?.en_name && c.en_name?.toLowerCase() === storedData.country.en_name.toLowerCase()) ||
          (storedData.country?.ar_name && c.ar_name === storedData.country.ar_name)
        );
        if (match) {
          storedData.country = match;
          handleChangeCountry("country", match.id!);
        }
      }

      const countryId = storedData.country?.id;
      if (countryId) {
        void getGoverns(countryId).then((govs) => {
          if (!storedData.city?.id && storedData.city?.en_name) {
            const cityMatch = govs.find((g: any) =>
              g.en_name?.toLowerCase().includes(storedData.city?.en_name?.toLowerCase()!) ||
              storedData.city?.en_name?.toLowerCase().includes(g.en_name?.toLowerCase()!)
            );
            if (cityMatch) {
              storedData.city = cityMatch;
              handleChangeCity("city", cityMatch.id!);

              // Nest next levels
              void getProvinces(cityMatch.id!).then((provs) => {
                if (!storedData.province?.id && storedData.province?.en_name) {
                  const provMatch = provs.find((p: any) => p.en_name?.toLowerCase().includes(storedData.province?.en_name?.toLowerCase()!));
                  if (provMatch) {
                    storedData.province = provMatch;
                    handleChangeProvince("province", provMatch.id!);
                  }
                }
              });
            }
          }
        });
      }

      const cityId = storedData.city?.id;
      if (cityId) getProvinces(cityId);

      const provId = storedData.province?.id;
      if (provId) getVillages(provId);

      setResumeData(storedData);
    }

    if (countries.length === 0) getCountries();
  }, [countries.length, temps]);

  useEffect(() => {
    if (foundCv) {
      const resume = safeJsonParse<IResume | null>(localStorage.getItem('resumeData'), null, 'Fill.resumeData')
      if (resume) setResumeData(resume)
    }
  }, [foundCv]);




  const Marital = ["Married", "Single", "Divorced", "Widowed"]
  const Military = ["Completed", "Not Completed", "Exempt", "Postponed", "Currently Serving"]





  const isValidSummary = (text: string) => {
    return text && text.trim().length >= 150;
  };

  const handleChangeSummary = (e?: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e?.target.value!;

    let errorMessage = "";

    if (!value.trim()) {
      errorMessage = t("Required", { lng: lang });
    } else if (!isValidSummary(value)) {
      errorMessage = t("Summary must contain at least 200 letters.");
    }

    setErrors((prev) => ({
      ...prev,
      summary: errorMessage,
    }));

    const updatedResume = {
      ...resumeData,
      summary: value,
    };

    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
  };


  const [errors, setErrors] = useState<Partial<Record<keyof IResume, string>>>({});
  const mapResumeToICVData = (): ICVData => {
    const tempId = Number(localStorage.getItem('tempId'))
    const color = (localStorage.getItem('color')!)
    return {
      temp_id: tempId,
      color: color!,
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
      languages: JSON.stringify(resumeData.languages || []),
      courses: JSON.stringify(resumeData.courses || []),
      work_History: JSON.stringify(resumeData.work_History || []),
      education: JSON.stringify(resumeData.education || []),
      skills: Array.isArray(resumeData.skills) ? resumeData.skills.join(', ') : '',
      personal_Links: Array.isArray(resumeData.personal_Links) ? resumeData.personal_Links?.join(', ') : '',
      image: resumeData.image || null!,
      is_paid: false
    };
  };

  const handleNext = async () => {
    setLoading(true)
    const token = localStorage.getItem("token")
    const res = await axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData(), {
      headers: {
        'Content-Type': `application/json`,
        'Authorization': `Bearer ${token}`
      }
    })

    if (res.status === 200) {
      addHeadingValues()
    }
  }


  const handleChange = (field: keyof IResume, value: any) => {
    const updatedResume = {
      ...resumeData,
      [field]: value,
    };
    if (value.length > 0) {
      setErrors({
        ...errors,
        [field]: ""
      })
    }
    setResumeData(updatedResume);
    localStorage.setItem('resumeData', JSON.stringify(updatedResume));
  }
  useEffect(() => {
    const storedData = safeJsonParse<IResume | null>(localStorage.getItem("resumeData"), null, 'Fill.resumeData');

    const newErrors: Partial<Record<keyof IResume, string>> = {};

    const requiredFields: (keyof IResume)[] = [
      "full_name",
      "village",
      "province",
      "city",
      "country",
      "phone",
      "email",
      "marital_status",
      "address_info",
      "military_status",
      "birth_date",
      "gender",
    ];

    requiredFields.forEach((key) => {
      const value = storedData ? storedData[key] : resumeData[key];

      let isEmpty = false;

      // لو الحقل object (country, province, city, village)
      if (typeof value === "object" && value !== null) {
        isEmpty = Object.keys(value).length === 0; // فاضي لو مفيش خصائص
      } else if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) {
        isEmpty = true;
      }

      if (isEmpty) {
        newErrors[key] = t("Required", { lng: lang });
      }
    });

    setErrors((prev) => ({
      ...prev,
      ...newErrors,
    }));

  }, [resumeData, t]);




  const addHeadingValues = () => {
    setLoading(true)
    const newErrors: Partial<Record<keyof IResume, string>> = {};
    try {
      const requiredFields: (keyof IResume)[] = [
        "full_name",
        "village",
        "province",
        "city",
        "country",
        "phone",
        "email",
        "summary",
        "marital_status",
        "military_status",
        "birth_date",
      ];

      requiredFields.forEach((key) => {
        const value = resumeData[key];
        const isEmpty =
          value === null ||
          value === undefined ||
          (typeof value === "string" && value.trim() === "");

        if (isEmpty) {
          newErrors[key] = t("Required");
        }
        if ((key === "city" || key === "country") && (value === "" || value === "0" || !value)) {
          newErrors[key] = t(`Required`);
        }
        if (key === "phone" && value && !/^\d+$/.test(value.toString())) {
          newErrors[key] = t("Phone must contain only numbers");
        }
        if (key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.toString())) {
          newErrors[key] = t("Invalid email address");
        }
        if (key === "summary" && value && !isValidSummary(value.toString())) {
          newErrors[key] = t("Summary must contain at least 200 letters.");
        }
      });
      if (Object.keys(newErrors).length > 0) {
        console.log("Errors found:", newErrors);
        setErrors(newErrors);
        toast.error(t("Please fill all required fields correctly"));
        return;
      }
      if (Object.keys(newErrors).length === 0) {
        navigate("/build-resume/add-educ");
      }

    } catch (error) {
      logError('Fill.handleNext', error);
      toast.error(getErrorMessage(error, t("Failed to save your details")));
    } finally {
      setLoading(false)

    }
  };






  useEffect(() => {
    const tempId = safeJsonParse<number | null>(localStorage.getItem('tempId'), null, 'Fill.tempId');
    if (tempId) setTempId(tempId);
  }, [countries]);
  useEffect(() => {
    // const tempId = JSON.parse(localStorage.getItem('tempId') || "null");

    // const findTemp = templates.find((temp: any) => temp.id == tempId)
    // if (findTemp) {
    //   if (!findTemp.withImage) {
    //     setIsTempWithImg(true);

    //   } else {
    //     console.log(false);

    //   }
    //   setIsTempWithImg(findTemp?.withImage)
    // }
  }, []);
  const handleLogout = () => {
    removeCookie('token')
    dispatch(clearFoundUser());
    navigate('/login')
  }
  const handleChangeCity = async (field: keyof IResume, value: number) => {
    const findCity = governs.find((city) => city.id === value);
    if (!findCity) return;
    await getProvinces(value || 0)
    const updatedResume = {
      ...resumeData,
      [field]: findCity,
    };
    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
    setErrors(prev => ({ ...prev, city: "" }));
  };
  const handleChangeProvince = async (field: keyof IResume, value: number) => {
    const findProv = provinces.find((prov) => prov.id === value);

    const updatedResume = {
      ...resumeData,
      [field]: findProv,
    };
    await getVillages(findProv?.id!)
    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
    setErrors({
      ...errors,
      province: ""
    })
  };
  const handleChangeVillage = (field: keyof IResume, value: number) => {
    const findVillage = villages.find((prov) => prov.id === value);
    const updatedResume = {
      ...resumeData,
      [field]: findVillage,
    };

    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));

    setErrors({
      ...errors,
      village: value > 0 ? "" : t("Required")
    })

  };

  useEffect(() => {
    const resume = safeJsonParse<IResume | null>(localStorage.getItem('resumeData'), null, 'Fill.resumeData') ?? sampleResume?.resume;
    const myTempId = safeJsonParse<number>(localStorage.getItem('tempId'), 0, 'Fill.tempId');
    const storedLinks = Array.isArray(resume?.personal_Links) ? resume.personal_Links : ['', ''];
    setLinks(storedLinks);
    if (myTempId > 0) {
      setTempId(myTempId);
      if (resume) setResumeData(resume);
    }
  }, []);

  const addNewLink = () => {
    const updated = [...links, ""];
    setLinks(updated);
    handleAddLink(updated);
  };

  const removeLink = (index: number) => {
    const updated = [...links];
    updated.splice(index, 1);
    setLinks(updated);
    handleAddLink(updated);
  };
  return (
    <div
      className={`overflow-y-auto hide-scrollbar h-screen w-full transition-colors duration-300 ${isDark ? "bg-gray-900 text-white" : "bg-gray-50 text-black"
        }`}
    >
      {loading &&
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-100'>
          <MattlobSpinner variant="orbit" size="md" color="white" />
        </div>}
      <div className="grid grid-cols-12 h-full">
        <div className="lg:col-span-2 col-span-12">
          <SideBar />
        </div>

        <div className="lg:col-span-10 col-span-12 p-10">
          <div className="flex justify-between lg:mt-0 mt-10">
            <div className="mb-6">
              <h1
                className={`lg:text-4xl font-bold mb-1 ${isDark ? "text-white" : "text-sky-700"
                  }`}
              >
                {t("Start filling your data")}
              </h1>
              <p
                className={`lg:text-sm text-xs lg:w-full w-45 ${isDark ? "text-gray-300" : "text-gray-600 text-sky-700"
                  }`}
              >
                {t("Enter your data below to make your resume more reachable...")}
              </p>
              <p className="text-xs text-red-500 pt-6">
                {t("* these fields are mandatory")}
              </p>
            </div>
            <div>
              <Button
                onClick={handleLogout}
                buttonContent={
                  <div
                    className={`flex gap-1 lg:text-sm text-xs p-2 shadow-md transition-all transform hover:shadow-lg duration-500 ${isDark
                      ? "bg-gray-800 text-sky-400"
                      : "text-[#0069a8] bg-white-300"
                      }`}
                  >
                    <LogOut size={18} />
                    <p>{t("signOut")} </p>
                  </div>
                }
              />
            </div>
          </div>

          <form className="grid grid-cols-12 gap-4">
            <div className="lg:col-span-4 col-span-12">
              <Input
                className={`w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "border-gray-700 bg-gray-800 text-white"
                  : "border-gray-300 bg-white text-black"
                  }`}
                label={t("First name")}
                onChange={(e) => handleChange("full_name", e.target.value)}
                errorMessage={errors.full_name}
                value={resumeData?.full_name}
              />
            </div>

            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Select Country")}
                onChange={(e) => handleChangeCountry("country", Number(e.target.value))}
                errorMessage={errors.country}
                value={resumeData.country?.id || 0}
                oneValue={
                  <>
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
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Select City")}
                onChange={(e) => handleChangeCity("city", Number(e.target.value))}
                errorMessage={errors.city}
                value={resumeData.city?.id || 0}
                oneValue={
                  <>
                    {governs?.map((country: ICountry) => {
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
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Province")}
                onChange={(e) => handleChangeProvince("province", Number(e.target.value))}
                errorMessage={errors.province}
                value={resumeData.province?.id || 0}
                oneValue={
                  <>
                    {provinces?.map((country: ICountry) => {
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
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Village")}
                onChange={(e) => handleChangeVillage("village", Number(e.target.value))}
                errorMessage={errors.village}
                value={resumeData.village?.id || 0}
                oneValue={
                  <>
                    {villages?.map((country: ICountry) => {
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
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              <Input
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "border-gray-700 bg-gray-800 text-white"
                  : "border-gray-300 bg-white text-black"
                  }`}
                label={t("Additional address info")}
                onChange={(e) => handleChange("address_info", e.target.value)}
                errorMessage={errors.address_info}
                value={resumeData?.address_info}
              />
            </div>

            <div className="lg:col-span-4 col-span-12"> <label htmlFor="phone">{t("Phone")}</label>
              <div dir={"ltr"} className="w-full">
                <PhoneInput
                  country={"eg"}
                  value={resumeData.phone || ""}
                  onChange={(phone) => handleChange("phone", phone)}
                  containerClass="w-full"
                  inputClass={`
                              !w-full !h-auto !text-base
                              border rounded  py-2 
                              focus:outline-none focus:ring-2 focus:ring-sky-500 transition
                              ${isDark
                      ? "!border-gray-700 !bg-gray-800 !text-white"
                      : "!border-gray-300 !bg-white !text-black"
                    }
                            `}
                  buttonClass={`
                      !border !rounded-l 
                      ${isDark
                      ? "!border-gray-700 !bg-gray-800"
                      : "!border-gray-300 !bg-white"
                    }
                    `}
                  dropdownClass={`
                        ${isDark
                      ? "!bg-gray-800 !text-white"
                      : "!bg-white !text-black"
                    }
                        !border !border-gray-300
                      `}
                  enableSearch
                />

                {errors.phone && (
                  <p className={`text-red-500 text-sm mt-1 ${lang === 'ar' ? "text-right" : ""}`}>{errors.phone}</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 col-span-12">
              <Input
                type="email"
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "border-gray-700 bg-gray-800 text-white"
                  : "border-gray-300 bg-white text-black"
                  }`}
                onChange={(e) => handleChange("email", e.target.value)}
                errorMessage={errors.email}
                value={resumeData?.email}
                label={t("Email")}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              {/* <Input
                className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "border-gray-700 bg-gray-800 text-white"
                  : "border-gray-300 bg-white text-black"
                  }`}
                onChange={(e) => handleChange("birth_date", e.target.value)}
                errorMessage={errors.birth_date}
                value={resumeData?.birth_date}
                type="date"
                label={t("Date of birth")}
              /> */}
              <div className="lg:col-span-4 col-span-12">
                <DatePicker
                  label={t("Date of birth")}
                  language={lang as "ar" | "en"}
                  value={resumeData.birth_date}
                  name={"birth_date"}
                  onChange={(e) => handleChange("birth_date", e.target.value)}
                  className=""
                />
                {errors.birth_date && (
                  <p className="mt-1 text-red-500 text-sm">{errors.birth_date}</p>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Marital status")}
                onChange={(e) => handleChange("marital_status", e.target.value)}
                errorMessage={errors.marital_status}
                value={resumeData?.marital_status}
                oneValue={
                  <>
                    {Marital.map((state, index) => {
                      return <option key={index} value={state}>{t(state)}</option>;
                    })}
                  </>
                }
                className={`w-full border rounded-md px-3 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            {/* {isTempWithImg ? ( */}
            {/* <div className="lg:col-span-4 col-span-12">
                <div className="relative">
                  <label htmlFor="">Add Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className={`block w-64 text-sm file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 file:text-sm file:font-medium hover:file:bg-blue-100 file:cursor-pointer cursor-pointer transition-all duration-200 ${isDark
                      ? "text-gray-300 file:bg-gray-700 file:text-sky-300 hover:file:bg-gray-600"
                      : "text-gray-500 file:bg-blue-50 file:text-blue-700"
                      }`}
                  />
                </div>
              </div> */}
            {/* ) : null} */}

            <div className="lg:col-span-4 col-span-12">
              <Select
                label={t("Gender")}
                name="gender"
                errorMessage={errors.gender}
                value={resumeData?.gender}
                onChange={(e) => handleChange("gender", e.target.value)}
                oneValue={
                  <>
                    {gender.map((state, index) => {
                      return <option key={index} value={state}>{t(state)}</option>;
                    })}
                  </>
                }
                className={`w-full border rounded-md px-3 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-4 col-span-12">
              <Select
                label={resumeData.gender === t("Male") ? t("Military status") : t("Public service")}
                onChange={(e) => handleChange("military_status", e.target.value)}
                errorMessage={errors.military_status}
                value={resumeData?.military_status}
                oneValue={
                  <>
                    {Military.map((state, index) => {
                      return <option key={index} value={state}>{t(state)}</option>;
                    })}
                  </>
                }
                className={`w-full border rounded-md px-3 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="col-span-12">
              <h1 className="text-xl text-sky-800 font-semibold mb-2">{t("links")} :</h1>
              <div className="grid grid-cols-1 gap-4">
                {links?.map((link, index) => (
                  <div key={index} className="flex gap-2 items-center w-full" dir="ltr">
                    <div className="grid grid-cols-1 w-full">
                      <Input
                        name={index.toString()}
                        label={index === 0
                          ? "GitHub"
                          : index === 1
                            ? "Linked in"
                            : `${t("Other Link")} ${index - 1 + 1}`}
                        value={link}
                        onChange={(e) => handleLinkChange(index, e.target.value)}
                        className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                          ? "bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-400"
                          : "border-gray-300 text-gray-900"}`} />
                    </div>
                    {index >= 2 && (
                      <button
                        type="button"
                        onClick={() => removeLink(index)}
                        className={`px-1 mt-4 hover:underline cursor-pointer transition ${isDark ? "text-red-400 hover:text-red-300" : "text-red-500"}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                ))}

                <Button
                  className={`mb-10 font-bold p-2 rounded-md transition-all ${isDark
                    ? "bg-sky-600 text-gray-100 hover:bg-sky-500"
                    : "bg-sky-200 text-black hover:bg-sky-300"}`}
                  title1={t("Add more links")}
                  titleClassname1="px-2"
                  onClick={addNewLink}
                  iconClass="fa fa-plus" />
              </div>
            </div>
            <div className="col-span-12 mb-10">
              <div className="w-full ">
                <label
                  htmlFor="summary"
                  className={`block text-sm font-medium mb-2 ${isDark ? "text-gray-300" : "text-gray-700"
                    }`}
                >
                  {t("Objective or summary")}
                </label>
                <textarea
                  name="summary"
                  onChange={handleChangeSummary}
                  className={`w-full h-40 border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                    ? "border-gray-700 bg-gray-800 text-white"
                    : "border-gray-400 bg-white text-black"
                    }`}
                  placeholder={t("Write a brief summary about yourself...")}
                  value={resumeData?.summary}
                />
                <p className="text-sm text-red-500 mt-1">
                  {errors.summary}
                </p>
              </div>
            </div>



          </form>
        </div>

        {showPreview ? (
          <div
            onClick={() => setShowPreview(!showPreview)}
            className="fixed inset-0 bg-gray-900/75 z-50 flex justify-center animate__animated animate__fadeIn"
          >
            <div
              className={`lg:scale-100 scale-60 w-180 mt-4 animate__animated animate__fadeInUp max-h-180 rounded-xl ${isDark ? "bg-gray-800" : "bg-white"
                }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end p-5">
                <X
                  className={`${isDark ? "text-sky-400" : "text-sky-700"} hover:text-red-500`}
                  onClick={() => setShowPreview(!showPreview)}
                />
              </div>
              <div mirror-id="modal-preview-container" className="py-5 max-h-150 overflow-y-auto hide-scrollbar rounded flex justify-center">
                <TemplatePreview
                  selectedTempId={tempId}
                  resume={{ ...sampleResume.resume, ...resumeData }}
                  color={resumeColor}
                  scale={0.7}
                />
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
  )
}

export default Fill
