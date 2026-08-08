import { FC, useEffect, useState } from "react";
import { ICountry, ICourse, ICVData, IResume } from "../../../Interfaces/interface";
import Button from "../../../Containers/Button";
import { ArrowLeft, ArrowRight, Pen, Trash2 } from "lucide-react";
import Input from "../../../Containers/Input";
import Select from "../../../Containers/Select";
import { axiosInst } from "../../../axios/axios";
import { sampleResume } from "../ChooseTemplate/TemplatePreview";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/store";
import { useTranslation } from "react-i18next";
import RadioButton from "../../../Containers/Radiobutton";
import DeleteModal from "../../../Containers/DeleteModal";
import { getErrorMessage, logError, safeJsonParse } from "../../../Utils/errors";
interface coursesProps {
  lang?: string
}
const Courses: FC<coursesProps> = ({ lang }) => {
  const workYears = Array.from({ length: 2025 - 1990 + 1 }, (_, i) => 1990 + i)
  const token = useSelector((state: RootState) => state.token.token)
  const workMonth = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const [errors, setErrors] = useState<Partial<Record<keyof ICourse, string>>>({});
  const [countries, setCountries] = useState<ICountry[]>([])
  const [governs, setGoverns] = useState<ICountry[]>([])
  const [deleteModal, setDeleteModal] = useState(false);
  const [resumeData, setResumeData] = useState<IResume>(() => ({
    courses: [],
  }));
  const { t } = useTranslation()
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const getName = (obj: any, lang: string) => {
    return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || '';
  };

  const [courId, setCourId] = useState(0)
  const [cour, setCour] = useState<ICourse>(() => ({
    course_name: '',
    institution: '',
    course_type: true,
    from_year: '',
    to_year: '',
    from_month: '',
    to_month: '',
    remote: false,
    present: false,
    details: '',
    country: {},
    city: {},
  }));
  const mapResumeToICVData = (): ICVData => {
    const tempId = Number(localStorage.getItem('tempId'))
    return {
      temp_id: tempId, // dynamic if needed
      heading: JSON.stringify({
        summary: resumeData.summary || '',
        email: resumeData.email || '',
        phone: resumeData.phone || '',
        country: resumeData.country || '',
        city: resumeData.city || '',
        name: `${resumeData.full_name || ''}`.trim()
      }),
      work_History: JSON.stringify(resumeData.work_History || []),
      education: JSON.stringify(resumeData.education || []),
      languages: JSON.stringify(resumeData.languages || []),
      courses: JSON.stringify(resumeData.courses || []),

    };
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
  const SubmitCourse = async () => {
    const res = await axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData(), {
      headers: {
        'Content-Type': `application/json`,
        'Authorization': `Bearer ${token}`
      }
    })
    if (res.status === 200) {
      toast.success(t("Course added successfully"))
    }

  };

  const addCourse = () => {
    try {
      const newErrors: Partial<Record<keyof ICourse, string>> = {};

      const currentCour = resumeData.courses || [];
      const isDefaultOnly = currentCour.length === 2 &&
        currentCour.every((exp) =>
          sampleResume.resume?.courses?.some((sample) =>
            JSON.stringify({ ...sample, id: undefined }) ===
            JSON.stringify({ ...exp, id: undefined })
          )
        );

      let cleanedCourses = isDefaultOnly ? [] : currentCour;

      let updatedCourses;

      if (courId > 0) {
        updatedCourses = cleanedCourses.map((course) =>
          course.id === courId ? { ...cour, id: courId } : course
        );

      } else {
        const maxId = cleanedCourses.reduce((max, course) => {
          return course.id && course.id > max ? course.id : max;
        }, 0);
        const newCour = { ...cour, id: maxId + 1, workTo: cour.to_year };
        updatedCourses = [...cleanedCourses, newCour];
      }
      (Object.keys(cour!) as (keyof ICourse)[]).forEach((key) => {
        const value = cour![key]
        const isEmpty = value === null || value === undefined || String(value).trim() === "";
        if (isEmpty) {
          newErrors[key] = t(`Required`);
        }
      });
      if (
        cour.from_year &&
        cour.to_year &&
        Number(cour.from_year) > Number(cour.to_year)
      ) {
        newErrors.from_year = t("Start date cannot be after end date");
      }
      if (cour.from_year === cour.to_year) {
        if (
          cour.from_month &&
          cour.to_month &&
          Number(cour.from_month) > Number(cour.to_month)
        ) {
          newErrors.from_year = t("Start month cannot be after end month");
        }
      }
      if (cour.from_year === cour.to_year && cour.from_month === cour.to_month) {
        newErrors.from_year = t("Start month cannot equals end month");

      }
      setErrors(newErrors);
      if (Object.keys(newErrors).length === 0) {
        const updatedResume: IResume = {
          ...resumeData,
          courses: updatedCourses,
        };
        setResumeData(updatedResume);
        localStorage.setItem("resumeData", JSON.stringify(updatedResume));
        SubmitCourse()

        setCour({
          course_name: '',
          course_type: true,
          institution: '',
          from_year: '',
          to_year: '',
          from_month: '',
          to_month: '',
          details: '',
          country: {},
          city: {},
        });

        setCourId(0); // Reset editing mode
      }
    } catch (error) {
      logError('Courses.addCourse', error);
      toast.error(getErrorMessage(error, t("Failed to save course")));
    }
  };
  useEffect(() => {
    const myTempId = safeJsonParse<number>(localStorage.getItem('tempId'), 0, 'Courses.tempId');
    const storedResume = safeJsonParse<IResume | null>(localStorage.getItem('resumeData'), null, 'Courses.resumeData')
    if (myTempId && storedResume)
      setResumeData(storedResume)
  }, []);
  const getCourById = (courId: number) => {
    setCourId(courId)

    const findCour: ICourse = resumeData.courses?.find((cour: ICourse) => cour.id == courId)!
    if (findCour) {
      setCour({
        course_name: findCour.course_name,
        course_type: findCour.course_type,
        institution: findCour.institution,
        from_year: findCour.from_year,
        to_year: findCour.to_year,
        from_month: findCour.from_month,
        to_month: findCour.to_month,
        details: findCour.details,
        country: findCour.country,
        city: findCour.city,
      })
    }
  }
  const deleteCourse = (courId: number) => {
    const updatedCourse = resumeData.courses?.filter(
      (cour) => cour.id !== courId
    );

    const updatedResume: IResume = {
      ...resumeData,
      courses: updatedCourse,
    };

    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
    setDeleteModal(false);
    toast.success(t("Course deleted successfully"));
    setCourId(0);
  };
  const handleCourChange = (field: keyof ICourse, value: any) => {
    if (field === 'to_year') {
      if (
        cour.from_year &&
        value &&
        Number(cour.from_year) > Number(value)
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
    setCour((prev) => ({
      ...prev,
      [field]: value,
    }));

  };

  const handleChangeCountry = async (field: keyof ICourse, value: number) => {
    let findObj;
    if (field === "country") {
      findObj = countries.find((c: ICountry) => c.id === value)
      await getGoverns(findObj?.id!)
    } else {
      findObj = governs.find((c: ICountry) => c.id === value)
    }
    setCour({
      ...cour,
      [field]: findObj
    })

  };

  const getGoverns = async (counId: number) => {
    try {
      const res = await axiosInst.get(`/api/Common/GetAllGovernmentByCountryId?countryId=${counId}`, {
        headers: {
          'Content-Type': `application/json`,
          'Authorization': `Bearer ${token}`
        }
      });
      setGoverns(res.data.data || []);
    } catch (err) {
      logError('Courses.getGoverns', err);
      setGoverns([]);
    }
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
      logError('Courses.getCountries', err)
      setCountries([])
      toast.error(getErrorMessage(err, t("Failed to load countries")))
    }
  }

  useEffect(() => {
    getCountries();
  }, []);




  return (
    <div
      className={`min-h-screen transition-all duration-300 ${isDark ? "bg-gray-900 text-white" : "text-black"
        }`}
    >
      {deleteModal && <DeleteModal isOpen={true} onConfirm={() => deleteCourse(courId)} onCancel={() => setDeleteModal(false)} />}
      <div className="mb-8">
        <p
          className={`lg:text-3xl font-extrabold ${isDark ? "text-white" : "text-sky-700"
            }`}
        >
          {t("Do you have any courses? ,Tell us")}
        </p>
        <p
          className={`text-sm mt-1 max-w-lg ${isDark ? "text-gray-300" : "text-gray-600"
            }`}
        >
          {t("Enter your intern name and date even if you are a current student or did not graduate.")}
        </p>
      </div>

      <form
        className="grid grid-cols-12 gap-4"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="lg:col-span-6 col-span-12 px-2">
          <Input
            className={`w-full rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border border-gray-300"
              }`}
            label={t("Institution")}
            value={cour?.institution}
            onChange={(e) => handleCourChange("institution", e.target.value)}
            errorMessage={errors.institution}
          />
        </div>

        <div className="lg:col-span-6 col-span-12 px-2">
          <Input
            className={`w-full rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border border-gray-300"
              }`}
            label={t("Course name")}
            value={cour?.course_name}
            onChange={(e) => handleCourChange("course_name", e.target.value)}
            errorMessage={errors.course_name}
          />
        </div>

        <div className="lg:col-span-6 col-span-12 px-2">
          <Select
            label={t("Country")}
            onChange={(e) => handleChangeCountry("country", Number(e.target.value))}
            errorMessage={errors.country}
            value={cour.country?.id}
            className={`w-full rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border border-gray-300"
              }`}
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

        <div className="lg:col-span-6 col-span-12 px-2">
          <Select
            label={t("City")}

            onChange={(e) => handleChangeCountry("city", Number(e.target.value))}
            errorMessage={errors.city}
            className={`w-full rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border border-gray-300"
              }`}
            value={cour.city?.id}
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

        {/* التاريخ */}
        <div className="col-span-12 px-2">
          <div className="grid lg:grid-cols-4 grid-cols-12 gap-3">

            {/* Start Month */}
            <div className="lg:col-span-1 col-span-6">
              <Select
                className={`w-full rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white border border-gray-300 text-gray-900"
                  }`}
                forSelect={t("Month")}
                label={t("Start Date")}
                oneValue={
                  <>
                    {workMonth.map((month, index) => (
                      <option key={index} value={month}>
                        {month}
                      </option>
                    ))}
                  </>
                }
                value={cour.from_month}
                onChange={(e) => handleCourChange("from_month", e.target.value)}
              />
              <div>
                <p className="text-sm text-red-500">{errors.from_year}</p>
              </div>
            </div>

            {/* Start Year */}
            <div className="lg:col-span-1 col-span-6">
              <Select
                className={`w-full rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white border border-gray-300 text-gray-900"
                  }`}
                forSelect={t("Year")}
                oneValue={
                  <>
                    {workYears.map((year, index) => (
                      <option key={index} value={year}>
                        {year}
                      </option>
                    ))}
                  </>
                }
                value={cour.from_year}
                onChange={(e) => handleCourChange("from_year", e.target.value)}
              />
            </div>

            {/* End Month */}
            <div className="lg:col-span-1 col-span-6">
              <Select
                forSelect={t("Month")}
                className={`w-full rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white border border-gray-300 text-gray-900"
                  }`}
                oneValue={
                  <>
                    {workMonth.map((month, index) => (
                      <option key={index} value={month}>
                        {month}
                      </option>
                    ))}
                  </>
                }
                value={cour.to_month}
                onChange={(e) => handleCourChange("to_month", e.target.value)}
                label={t("End Date")}
              />
              <div>
                <p className="text-sm text-red-500">{errors.to_year}</p>
              </div>
            </div>

            {/* End Year */}
            <div className="lg:col-span-1 col-span-6">
              <Select
                forSelect={t("Year")}
                className={`w-full rounded px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 transition ${isDark
                  ? "bg-gray-800 border-gray-700 text-white"
                  : "bg-white border border-gray-300 text-gray-900"
                  }`}
                oneValue={
                  <>
                    {workYears.map((year, index) => (
                      <option key={index} value={year}>
                        {year}
                      </option>
                    ))}
                  </>
                }
                value={cour.to_year}
                onChange={(e) => handleCourChange("to_year", e.target.value)}
              />
            </div>

          </div>
        </div>
        <div className="col-span-6 grid lg:grid-cols-3 grid-cols-1 px-3">
          <div className="col-span-12 mb-2">
            <h1>{t("Study type")}</h1>
          </div>
          <RadioButton
            name="courseType"
            value="true"
            label={t("Remotely")}
            checked={cour.course_type === true}
            onChange={(e) => setCour((prev) => ({
              ...prev,
              course_type: e.target.value === "true",
            }))} />

          <RadioButton
            name="courseType"
            value="false"
            label={t("Onsite")}
            checked={cour.course_type === false}
            onChange={(e) => setCour((prev) => ({
              ...prev,
              course_type: e.target.value === "true",
            }))} />
        </div>

        <div className="col-span-12">
          <label
            htmlFor="desc"
            className={`block text-sm font-medium mb-1 ${isDark ? "text-gray-300" : "text-gray-700"
              }`}
          >
            {t("Description")}
          </label>
          <textarea
            id="desc"
            rows={4}
            value={cour.details}
            onChange={(e) => handleCourChange("details", e.target.value)}
            className={`w-full rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none ${isDark
              ? "bg-gray-800 border-gray-700 text-white"
              : "bg-white border border-gray-300"
              }`}
          />
          <div>
            <p className="text-sm text-red-500">{errors.details}</p>
          </div>
        </div>

        <div className="col-span-12 flex justify-end mb-10">
          <Button
            onClick={addCourse}
            title={courId == 0 ? t("Add") : t("Update")}
            className={`rounded-full py-2 px-6 transition-all duration-300 ${isDark
              ? "bg-sky-700 hover:bg-sky-600 text-white"
              : "bg-sky-600 hover:bg-sky-700 text-white"
              }`}
          />
        </div>
      </form>

      {/* Courses list */}
      <div className="mb-20">
        {resumeData?.courses
          ?.filter(
            (edu) =>
              !sampleResume.resume?.courses?.some(
                (sample) =>
                  JSON.stringify({ ...sample, id: undefined }) ===
                  JSON.stringify({ ...edu, id: undefined })
              )
          )
          .map((cour, index) => (
            <div
              key={cour.id || index}
              className={`w-full rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 mb-8 overflow-hidden group border ${isDark
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-100"
                }`}
            >
              <div className="h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

              <div className="flex flex-col lg:flex-row justify-between p-4 sm:p-6 items-start gap-6">
                <div className="flex-1 space-y-4 w-full">
                  <div className="flex items-start sm:items-center gap-3 flex-wrap">
                    <p
                      className={`text-xl font-semibold break-words ${isDark
                        ? "text-gray-200"
                        : "text-gray-900 group-hover:text-indigo-600"
                        }`}
                    >
                      <span className="text-gray-500 text-sm font-normal mx-2">
                        {t("Institution")}:
                      </span>
                      {cour.institution}
                    </p>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 sm:ml-5 ml-0 flex-wrap">
                    <p
                      className={`text-lg font-medium break-words ${isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      <span className="text-gray-500 text-sm mr-2">
                        {t("Course name")}:
                      </span>
                      <span className="inline-flex items-center px-3 mx-2 py-1 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200">
                        📚 {cour.course_name}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 sm:ml-5 ml-0 flex-wrap">
                    <p
                      className={`break-words ${isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      <span className="text-gray-500 text-sm mr-2">
                        {t("Location")}:
                      </span>
                      <span className="inline-flex items-center px-2.5 mx-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                        🌍 {getName(cour.city, lang!)}, {getName(cour.country, lang!)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-start sm:items-center gap-3 sm:ml-5 ml-0 flex-wrap">
                    <div className="flex flex-wrap items-start sm:items-center gap-4">
                      {/* From */}
                      <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                        <span className="text-gray-500 text-sm mr-2">{t("From")}:</span>

                        <span className="inline-flex items-center px-3 mx-2 py-1 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200">
                          📅 {lang === "ar"
                            ? `${toArabicNumbers(cour.from_month)}, ${toArabicNumbers(cour.from_year)}`
                            : `${cour.from_month}, ${cour.from_year}`
                          }
                        </span>
                      </p>

                      {/* Arrow */}
                      <span className="text-gray-400 hidden sm:inline">
                        {lang === "ar" ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
                      </span>

                      {/* To */}
                      <p className={isDark ? "text-gray-300" : "text-gray-700"}>
                        <span className="text-gray-500 text-sm mr-2">{t("To")}:</span>

                        <span className="inline-flex items-center px-3 mx-2 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          📅 {lang === "ar"
                            ? `${toArabicNumbers(cour.to_month)}, ${toArabicNumbers(cour.to_year)}`
                            : `${cour.to_month}, ${cour.to_year}`
                          }
                        </span>
                      </p>
                    </div>

                  </div>
                  <div className="flex items-start sm:items-center gap-3 sm:ml-5 ml-0 flex-wrap">
                    <p
                      className={`${isDark ? "text-gray-300" : "text-gray-700"
                        }`}
                    >
                      <span
                        className={`text-sm mr-2 ${isDark ? "text-gray-400" : "text-gray-500"
                          }`}
                      >
                        {t("Study type")}:
                      </span>
                      <span className="inline-flex items-center px-3 mx-2 py-1 rounded-full text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {cour.course_type ? t("Remotely") : t("Onsite")}
                      </span>
                    </p>
                  </div>
                </div>

                <span className="flex gap-3 self-end sm:self-start w-full sm:w-auto justify-end sm:justify-start">
                  <Button
                    btnContentClassname="p-0"
                    className="items-center"
                    onClick={() => { setCourId(cour.id!), setDeleteModal(true) }}
                    buttonContent={
                      <div className="p-3 hover:bg-red-50 rounded-lg transition-all duration-200 border border-red-200 hover:border-red-300 text-center">
                        <Trash2
                          color="red"
                          size={18}
                        />
                      </div>
                    }
                  />
                  <Button
                    btnContentClassname="p-0"
                    className="items-center"
                    onClick={() => getCourById(cour.id!)}
                    buttonContent={
                      <div className="p-3 hover:bg-green-50 rounded-lg transition-all duration-200 border border-green-200 hover:border-green-300 text-center">
                        <Pen
                          color="green"
                          size={18}
                        />
                      </div>
                    }
                  />
                </span>
              </div>
            </div>
          ))}
      </div>


    </div>
  )
}

export default Courses;
