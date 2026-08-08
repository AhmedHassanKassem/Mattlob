import { ArrowLeft, ArrowRight, Pen, Trash2 } from "lucide-react"
import Button from "../../../Containers/Button"
import { useTranslation } from "react-i18next"
import { useSelector } from "react-redux"
import { RootState } from "../../../Redux/store"
import Input from "../../../Containers/Input"
import Select from "../../../Containers/Select"

import { useEffect, useState } from "react"

import { sampleResume } from "../ChooseTemplate/TemplatePreview"
import { ICountry, ICVData, IResume, IVolunteer } from "../../../Interfaces/interface"
import { axiosInst } from "../../../axios/axios"
import { toast } from "react-toastify"
import DeleteModal from "../../../Containers/DeleteModal"
import { getErrorMessage, logError, safeJsonParse } from "../../../Utils/errors"


interface PServiceProps {
  resumeData: IResume;
  setResumeData: React.Dispatch<React.SetStateAction<IResume>>;
}

const PService = ({ resumeData, setResumeData }: PServiceProps) => {
  const { t } = useTranslation()
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const token = useSelector((state: RootState) => state.token.token)
  const lang = useSelector((state: RootState) => state.resumeLang.resumeLang)
  const [countries, setCountries] = useState<ICountry[]>([])
  const [governs, setGoverns] = useState<ICountry[]>([])
  const [tempId, setTempId] = useState(0)
  const [pubId, setPubId] = useState(0)
  const [deleteModal, setDeleteModal] = useState(false);
  const workMonth = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const workYears = Array.from({ length: 2025 - 1990 + 1 }, (_, i) => 1990 + i);
  const [errors, setErrors] = useState<Partial<Record<keyof IVolunteer, string>>>({});
  const getName = (obj: any, lang: string) => {
    return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || '';
  };

  const [pub, setPub] = useState<IVolunteer>({
    role: '',
    company: '',
    from_year: '',
    to_year: '',
    from_month: '',
    to_month: '',
    country: {},
    city: {},
    details: '',
  })
  const handleChangeCountry = async (field: keyof IVolunteer, value: number) => {
    let findObj;
    if (field === "country") {
      findObj = countries.find((c: ICountry) => c.id === value)
      await getGoverns(findObj?.id!)
    } else {
      findObj = governs.find((c: ICountry) => c.id === value)
    }
    setPub({
      ...pub,
      [field]: findObj
    })

  };
  const mapResumeToICVData = (overrides?: { public_service?: IVolunteer[] }): ICVData => {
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
      public_service: JSON.stringify(overrides?.public_service || resumeData.public_service || []),
      courses: JSON.stringify(resumeData.courses || []),
      education: JSON.stringify(resumeData.education || []),
      languages: JSON.stringify(resumeData.languages || []),

    };
  };
  const handlePubChange = (field: keyof IVolunteer, value: any) => {
    if (field === 'to_year') {
      if (
        pub.from_year &&
        value &&
        Number(pub.from_year) > Number(value)
      ) {
        setErrors({
          from_year: t("Start date cannot be after end date")
        })
      } else {
        setErrors({
          from_year: ""

        })
      }

    }
    setPub((prev) => ({
      ...prev,
      [field]: value,
    }));

  };
  const getCountries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllCountries', {
        headers: {
          'Content-Type': `application/json`,
          'Authorization': `Bearer ${token}`
        }
      })
      setCountries(res.data.data || [])
    } catch (err) {
      logError('PService.getCountries', err)
      setCountries([])
      toast.error(getErrorMessage(err, t("Failed to load countries")))
    }
  }

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`);
      setGoverns(res.data.data || []);
    } catch (err) {
      logError('PService.getGoverns', err);
      setGoverns([]);
    }
  };
  useEffect(() => {
    getCountries()
  }, [])

  const addPub = async () => {
    try {
      const newErrors: Partial<Record<keyof IVolunteer, string>> = {};

      (Object.keys(pub!) as (keyof IVolunteer)[]).forEach((key) => {
        const excludedKeys: (keyof IVolunteer)[] = ["details"];
        if (excludedKeys.includes(key)) return;
        const value = pub![key]
        const isEmpty =
          value === null ||
          value === undefined ||
          (typeof value === "string" && value.trim() === "") ||
          (typeof value === "object" &&
            value !== null &&
            Object.keys(value).length === 0);
        if (isEmpty) {
          newErrors[key] = t(`Required`);
        }

      });
      if (
        pub.from_year &&
        pub.to_year &&
        Number(pub.from_year) > Number(pub.to_year)
      ) {
        newErrors.from_year = t("Start date cannot be after end date");
      }
      if (pub.from_year === pub.to_year) {
        if (
          pub.from_month &&
          pub.to_month &&
          Number(pub.from_month) > Number(pub.to_month)
        ) {
          newErrors.from_year = t("Start month cannot be after end month");
        }
      }
      if (pub.from_year === pub.to_year && pub.from_month === pub.to_month) {
        newErrors.from_year = t("Start month cannot equals end month");

      }
      setErrors(newErrors);

      if (Object.keys(newErrors).length === 0) {
        let finalUpdatedPub: IVolunteer[] = [];

        setResumeData((prev) => {
          const currentPub = prev.public_service || [];
          const isDefaultOnly = currentPub.length === 2 &&
            currentPub.every((v) =>
              sampleResume.resume?.public_service?.some((sample: any) =>
                JSON.stringify({ ...sample, id: undefined }) ===
                JSON.stringify({ ...v, id: undefined })
              )
            );

          let cleanedPub = isDefaultOnly ? [] : currentPub;

          if (pubId > 0) {
            finalUpdatedPub = cleanedPub.map((p) =>
              p.id == pubId ? { ...pub, id: pubId, workTo: pub.to_year } : p
            );
          } else {
            const maxId = cleanedPub.reduce((max, obj) => {
              return obj.id && obj.id > max ? obj.id : max;
            }, 0);
            const newPub = { ...pub, id: maxId + 1, workTo: pub.to_year };
            finalUpdatedPub = [...cleanedPub, newPub];
          }

          const updatedResume = { ...prev, public_service: finalUpdatedPub };

          axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData({ public_service: finalUpdatedPub }), {
            headers: {
              'Content-Type': `application/json`,
              'Authorization': `Bearer ${token}`
            }
          }).then(res => {
            if (res.status === 200) {
              pubId > 0 ? toast.success(t("Public Service updated successfully")) : toast.success(t("Public Service added successfully"))
            }
          }).catch((err) => {
            logError('PService.savePublicService', err)
            toast.error(getErrorMessage(err, t("Failed to save public service")))
          });

          localStorage.setItem("resumeData", JSON.stringify(updatedResume));
          return updatedResume;
        });

        setPub({
          role: '',
          company: '',
          from_year: '',
          to_year: '',
          from_month: '',
          to_month: '',
          details: '',
          country: {},
          city: {}
        });

        setCountries([])
        getCountries()
        setGoverns([])
        setPubId(0);
      }
    } catch (error) {
      logError('PService.addPub', error);
      toast.error(getErrorMessage(error, t("Failed to save public service")));
    }
  };

  const getPubById = (id: number) => {
    setPubId(id)

    const findPub: IVolunteer = resumeData.public_service?.find((exp: IVolunteer) => exp.id == id)!
    if (findPub) {
      getGoverns(findPub.country.id!)
      setPub({
        role: findPub.role,
        company: findPub.company,
        from_year: findPub.from_year,
        to_year: findPub.to_year,
        from_month: findPub.from_month,
        to_month: findPub.to_month,
        city: findPub.city,
        country: findPub.country,
        details: findPub.details,
      })
    }
  }
  const deletePub = (id: number) => {
    const updatedPub = resumeData.public_service?.filter(
      (exp) => exp.id !== id
    );

    setResumeData((prev) => {
      const updated = { ...prev, public_service: updatedPub };
      localStorage.setItem("resumeData", JSON.stringify(updated));
      return updated;
    });
    setPubId(0);
    toast.success(t("Public Service deleted successfully"));
    setDeleteModal(false);
  };


  useEffect(() => {
    const myTempId = safeJsonParse<number>(localStorage.getItem('tempId'), 0, 'PService.tempId');
    if (myTempId)
      setTempId(myTempId)
  }, []);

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


  return (
    <>
      {deleteModal && <DeleteModal isOpen={true} onConfirm={() => deletePub(pubId)} onCancel={() => setDeleteModal(false)} />}
      <div className="mb-2">
        <h1 className={`lg:text-4xl font-bold mb-1 lg:w-full w-45 ${isDark ? "text-white" : "text-sky-700"}`}>
          {t("Tell us about your completed public service")}</h1>
        <p className={`${isDark ? "text-gray-300" : "text-gray-600 text-sky-700"} lg:text-sm text-xs lg:w-full w-45`}>
          {t("List your public service work with bullet points that explain your tasks and contributions")}</p>
      </div>
      <form className="grid grid-cols-12 gap-4">
        <div className="lg:col-span-6 col-span-12">
          <Input
            label={t("Title")}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`}
            value={pub.role}
            onChange={(e) => handlePubChange('role', e.target.value)}
            errorMessage={errors.role} />
        </div>
        <div className="lg:col-span-6 col-span-12">
          <Input
            label={t("Institution name")}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`}
            value={pub.company}
            onChange={(e) => handlePubChange('company', e.target.value)}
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
            value={pub.from_month}
            onChange={(e) => handlePubChange('from_month', e.target.value)} />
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
            value={pub.from_year}
            onChange={(e) => handlePubChange('from_year', e.target.value)} />
        </div>

        <div className="lg:col-span-3 col-span-6">
          <Select
            forSelect={t("Month")}

            className={`${isDark ? "border-gray-700 text-white bg-gray-800" : "border-gray-300 bg-white text-black"} w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}`}
            oneValue={<>
              {workMonth.map((month, index) => (
                <option key={index} value={month}>
                  {lang === 'ar' ? toArabicNumbers(month) : month}
                </option>
              ))}
            </>}
            value={pub.to_month}
            onChange={(e) => handlePubChange('to_month', e.target.value)}
            label={t("End Work Date")} />
          <div><p className="text-sm text-red-500">{errors.to_year}</p></div>
        </div>

        <div className="lg:col-span-3 col-span-6">
          <Select
            forSelect={t("Year")}
            className={` ${isDark ? "border-gray-700 text-white bg-gray-800" : "border-gray-300 bg-white text-black"} w-full border rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark ? "border-gray-700 text-white" : "border-gray-300 text-black"}`}
            oneValue={<>
              {workYears.map((year, index) => (
                <option key={index} value={year}>
                  {lang === 'ar' ? toArabicNumbers(year) : year}
                </option>
              ))}
            </>}
            value={pub.to_year}
            onChange={(e) => handlePubChange('to_year', e.target.value)} />
        </div>
        <div className="lg:col-span-6 col-span-12">
          <Select
            name="country"
            label={t("Country")}
            onChange={(e) =>
              handleChangeCountry("country", Number(e.target.value))
            }
            errorMessage={errors.country}
            className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-gray-100"
              : "bg-white border-gray-300 text-black"
              }`}
            value={pub.country?.id || 0}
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
          />
        </div>
        <div className="lg:col-span-6 col-span-12">
          <Select
            label={t("City")}
            onChange={(e) =>
              handleChangeCountry("city", Number(e.target.value))
            }
            errorMessage={errors.city}
            className={`w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-gray-100"
              : "bg-white border-gray-300 text-black"
              }`}
            value={pub.city?.id}
            oneValue={
              <>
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
              </>
            }
          />
        </div>
        <div className="col-span-12">
          <label htmlFor="desc" className={`block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"}`}>{t("Description")}</label>
          <textarea
            id="desc"
            rows={4}
            value={pub.details}
            onChange={(e) => handlePubChange('details', e.target.value)}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none transition ${isDark ? "border-gray-700 bg-gray-800 text-white" : "border-gray-300 bg-white text-black"}`} />
        </div>

        <div className="col-span-12 flex justify-end mb-10">
          <Button
            onClick={addPub}
            title={pubId == 0 ? t("Add") : t("Update")}
            className={`rounded-full py-2 px-6 transition-all duration-300 ${isDark ? "bg-sky-600 hover:bg-sky-700 text-white" : "bg-sky-600 hover:bg-sky-700 text-white"}`} />
        </div>
      </form>
      {Array.isArray(resumeData?.public_service) &&
        resumeData?.public_service
          .filter((v: IVolunteer) =>
            !sampleResume.resume?.public_service?.some(
              (sample) =>
                JSON.stringify({ ...sample, id: undefined }) ===
                JSON.stringify({ ...v, id: undefined })
            )
          )
          .map((v: IVolunteer, index: number) => (
            <div
              key={v.id || index}
              className={`w-full rounded-xl shadow-lg hover:shadow-xl mt-5 transition-all duration-300 mb-8 overflow-hidden group ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-100"}`}
            >
              <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

              <div className="flex flex-col lg:flex-row justify-between p-6 items-start gap-6">
                <div className="flex-1 space-y-4 w-full">
                  <div className="flex items-start sm:items-center gap-3 flex-wrap">
                    <div className="w-2 h-2 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#60a5fa" : "#3b82f6" }}></div>
                    <p className={`text-xl font-semibold group-hover:text-blue-600 transition-colors break-words ${isDark ? "text-gray-100" : "text-gray-900"}`}>
                      <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Job title")}:</span>
                      {v.role}
                    </p>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 mx-0 sm:ml-5 flex-wrap">
                    <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                    <p className={`text-lg font-medium break-words ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                      <span className={`text-sm font-normal mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Institution name")}:</span>
                      {v.company}
                    </p>
                  </div>


                  <div className="flex items-start sm:items-center gap-3 ml-0 sm:ml-5 flex-wrap">
                    <div className="w-1.5 h-1.5 rounded-full mt-1 sm:mt-0" style={{ backgroundColor: isDark ? "#9ca3af" : "#9ca3af" }}></div>
                    <div className="flex flex-wrap items-start sm:items-center gap-4">
                      <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
                        <span className={`text-sm mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("From")}:</span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                          {lang === 'ar' ? toArabicNumbers(v.from_month) : v.from_month}, {lang === 'ar' ? toArabicNumbers(v.from_year) : v.from_year}
                        </span>
                      </p>
                      <span className="text-gray-400 hidden sm:inline">{lang === "ar" ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}</span>

                      <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
                        <span className={`text-sm mx-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("To")}:</span>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          {v.to_year === "Present" || v.to_month === "Present" ? t("present") : lang === 'ar' ? toArabicNumbers(v.to_month) : v.to_month}, {lang === 'ar' ? toArabicNumbers(v.to_year) : v.to_year}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start sm:items-center gap-3 sm:ml-5 ml-0 flex-wrap">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-1 sm:mt-0"></div>
                    <p
                      className={`break-words ${isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      <span
                        className={`text-sm mx-2 ${isDark ? "text-gray-400" : "text-gray-500"
                          }`}
                      >
                        {t("Location")}:
                      </span>
                      <span className="inline-flex items-center px-2.5 mx-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        📍 {getName(v.city, lang!)}, {getName(v.country, lang!)}
                      </span>
                    </p>
                  </div>
                  {v.details && <div className="ml-0 sm:ml-5 mt-4">
                    <p className={`text-sm mb-2 ${isDark ? "text-gray-400" : "text-gray-500"}`}>{t("Description")}:</p>
                    <p className={`leading-relaxed p-4 rounded-lg border-l-4 text-sm break-words ${isDark ? "bg-gray-900 border-blue-400 text-gray-200" : "bg-gray-50 border-blue-200 text-gray-700"}`}>
                      {v.details}
                    </p>
                  </div>}
                </div>

                <span className="flex gap-3 self-end sm:self-start flex-shrink-0">
                  <Button
                    btnContentClassname="hover:bg-red-50 rounded-lg transition-all duration-200"
                    onClick={() => { setPubId(v.id!); setDeleteModal(true); }}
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
                    onClick={() => getPubById(v.id!)}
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

    </>
  )
}

export default PService