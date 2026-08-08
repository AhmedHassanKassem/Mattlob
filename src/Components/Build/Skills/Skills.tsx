import { useEffect, useState } from "react";
import Button from "../../../Containers/Button"
import SideBar from "../../../Containers/SideBar"
import { ChevronLeft, ChevronRight, Edit, Eye, Globe, LogOut, Pen, PlusCircle, Search, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import TemplatePreview, { sampleResume } from "../ChooseTemplate/TemplatePreview";
import { toast } from "react-toastify";
import MultiSelectDropdown from "../../../Containers/MultiSelect";
import { ICVData, ILanguage, IResume, ISkills } from "../../../Interfaces/interface";
import { axiosInst } from "../../../axios/axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../Redux/store";
import { getSkillsAction } from "../../../Redux/Skills/skillsAction";
import { clearFoundUser } from "../../../Redux/Slices/userSlice";
import { useTranslation } from "react-i18next";
import { removeCookie } from "../../../Utils/cookies";
import Select from "../../../Containers/Select";
import MattlobSpinner from "../../../Containers/MattlobSpinners";
import { getErrorMessage, logError, safeJsonParse } from "../../../Utils/errors";

const Skills = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const token = useSelector((state: RootState) => state.token.token)
  const [skills, setSkills] = useState<ISkills[]>([]);
  const [showPreview, setShowPreview] = useState(false)
  const [isOpen, setIsOpen] = useState(false);
  const resumeColor = useSelector((state: RootState) => state.resumeColor.resumeColor)
  const lang = useSelector((state: RootState) => state.resumeLang.resumeLang)
  const [searchTerm, setSearchTerm] = useState('');
  const [tempId, setTempId] = useState(0);
  const dispatch: AppDispatch = useDispatch()
  const [langId, setLangId] = useState(0)
  const [chosenLang, setChosenLangId] = useState(0)
  const [loading, setLoading] = useState(false)

  const [resumeData, setResumeData] = useState<IResume>(() => ({
    skills: []
  }));
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const [langErrors, setLangErros] = useState<Partial<Record<keyof ILanguage, string>>>({});

  const [addLangs, setAddLangs] = useState<ILanguage>({
    language: '',
    proficiency: ''
  })
  const availableSkills = useSelector((state: RootState) => state.skills.skills)
  const loadingSkills = useSelector((state: RootState) => state.skills.loading)
  const langProfs = [t("A1 – Beginner"), t("A2 – Elementary – Pre-Intermediate"), t("B1 – Intermediate"), t("B2 – Upper Intermediate"), t("C1 – Advanced"), t("C2 – Proficient – Mastery")]
  const languages = [
    { id: 1, label: t("English") },
    { id: 2, label: t("Arabic") },
    { id: 3, label: t("French") },
    { id: 4, label: t("Chinese") },
    { id: 5, label: t("Japanese") },
    { id: 6, label: t("German") },
  ];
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
      education: JSON.stringify(resumeData.education || []),
      courses: JSON.stringify(resumeData.courses || []),
      languages: JSON.stringify(resumeData.languages || []),
      skills: JSON.stringify(resumeData.skills || []),
      is_paid: false
    };
  };
  const deleteSkill = (skillToDelete: any) => {
    const updatedSkills: ISkills[] = skills.filter((skill) => skill !== skillToDelete);
    setSkills(updatedSkills);

    const updatedResume = {
      ...resumeData,
      skills: updatedSkills,
    };
    setResumeData(updatedResume);
    localStorage.setItem('resumeData', JSON.stringify(updatedResume));
    toast.success(t("Skill deleted successfully"));
  };

  const handleSkillSelect = (updated: ISkills[]) => {
    const sanitized = updated.map(s => s ?? "");

    // Check if we are adding a skill (updated.length > skills.length)
    if (updated.length > skills.length) {
      const addedSkill = updated[updated.length - 1];
      const isDuplicate = skills.some(s => s.id === addedSkill.id);

      if (isDuplicate) {
        toast.error(t("Skill already added"));
        return; // Don't proceed with update if it's a duplicate (though MultiSelect usually prevents this)
      } else {
        toast.success(t("Skill added successfully"));
      }
    }

    setSkills(sanitized);

    const updatedResume = {
      ...resumeData,
      skills: sanitized,
    };

    setResumeData(updatedResume);
    localStorage.setItem('resumeData', JSON.stringify(updatedResume));
  };


  const getFilteredSkills = async (search: string = "") => {
    dispatch(getSkillsAction(search, token))
  };

  useEffect(() => {
    const myTempId = safeJsonParse<number>(localStorage.getItem('tempId'), 0, 'Skills.tempId');
    const storedResume = safeJsonParse<IResume | null>(localStorage.getItem('resumeData'), null, 'Skills.resumeData')
    if (myTempId)
      setTempId(myTempId);
    if (storedResume) {
      setSkills(storedResume.skills ?? [])
      setResumeData(storedResume)
    }
  }, []);

  const handleNext = async () => {
    setLoading(true)
    try {
      if (!resumeData?.skills || resumeData?.skills?.length < 3) {
        toast.error(t("Please add at least 3 skills"));
        return;
      }
      const langs = resumeData.languages;
      if (
        !Array.isArray(langs) ||
        langs.length < 1 ||
        langs.every((lang) => !lang.language?.trim())
      ) {
        toast.error(t("Please add at least 1 or 2 languages"));
        return;
      }
      else {
        const res = await axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData(), {
          headers: {
            'Content-Type': `application/json`,
            'Authorization': `Bearer ${token}`
          }
        })
        if (res.status === 200) {
          navigate('/build-resume/pdf-download')

        }
      }
    } catch (error) {
      logError('Skills.handleNext', error);
      toast.error(getErrorMessage(error, t("Failed to save your skills")));
    } finally {
      setLoading(false)
    }
  };

  const handleLogout = () => {
    removeCookie('token')
    dispatch(clearFoundUser());
    navigate('/login')
  }
  const getLangById = (langId: number) => {
    setLangId(langId)

    const findLang: ILanguage = resumeData.languages?.find((lang: ILanguage) => lang.id == langId)!
    if (findLang) {
      setAddLangs({
        language: findLang.language,
        proficiency: findLang.proficiency,
      })
    }
  }
  const deleteEdu = (langId: number) => {
    const updatedLang = resumeData.languages?.filter(
      (lang) => lang.id !== langId
    );

    const updatedResume: IResume = {
      ...resumeData,
      languages: updatedLang,
    };

    setResumeData(updatedResume);
    localStorage.setItem("resumeData", JSON.stringify(updatedResume));
    toast.success(t("Language deleted successfully"));
  };

  const handleChangeLang = (field: keyof ILanguage, value: any) => {
    const findLang = languages.find((lang) => lang.label == value)!
    findLang ? setChosenLangId(findLang.id) : null
    setAddLangs((prev) => ({
      ...prev!,
      [field]: value,
    }));
  }


  const getProficiencyColor = (proficiency: string) => {
    switch (proficiency) {
      case t('A1 – Beginner'):
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case t('A2 – Elementary – Pre-Intermediate'):
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case t('B1 – Intermediate'):
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case t('B2 – Upper Intermediate'):
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case t('C1 – Advanced'):
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case t('C2 – Proficient – Mastery'):
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getProficiencyIcon = (proficiency: string) => {
    switch (proficiency) {
      case t("A1 – Beginner"):
        return '★☆☆☆☆';
      case t("A2 – Elementary – Pre-Intermediate"):
        return '★★☆☆☆';
      case t("B1 – Intermediate"):
        return '★★★☆☆';
      case t("B2 – Upper Intermediate"):
        return '★★★★☆';
      case t("C1 – Advanced"):
        return '★★★★★';
      case t("C2 – Proficient – Mastery"):
        return '★★★★★';
      default:
        return '★☆☆☆☆';
    }
  };

  const addLang = () => {
    const findLang: ILanguage = resumeData.languages?.find((lang) => lang.id === chosenLang)!
    if (findLang) {
      toast.error(t("This language is already added"))
      setChosenLangId(0)
      setAddLangs({
        language: '',
        proficiency: ''
      });
      return;
    }
    const newErrors: Partial<Record<keyof ILanguage, string>> = {};

    try {
      const currentLangs = resumeData.languages || [];

      const isDefaultOnly =
        currentLangs.length === 2 &&
        currentLangs.every((lang) =>
          sampleResume.resume?.languages?.some(
            (sample) =>
              JSON.stringify({ ...sample, id: undefined }) ===
              JSON.stringify({ ...lang, id: undefined })
          )
        );

      let cleanedLangs = isDefaultOnly ? [] : currentLangs;

      let updatedLanguages;

      if (langId > 0) {
        updatedLanguages = cleanedLangs.map((lang) =>
          lang.id === langId ? { ...addLangs, id: langId } : lang
        );
      } else {
        const maxId = cleanedLangs.reduce((max, lang) => {
          return lang.id && lang.id > max ? lang.id : max;
        }, 0);
        const newLang = { ...addLangs, id: maxId + 1 };
        updatedLanguages = [...cleanedLangs, newLang];
      }
      (Object.keys(addLangs) as (keyof ILanguage)[]).forEach((key) => {
        const value = addLangs[key];
        const isEmpty =
          value === null || value === undefined || String(value).trim() === "";
        if (isEmpty) {
          newErrors[key] = t(`Required`);
        }
      });
      setLangErros(newErrors);
      if (Object.keys(newErrors).length === 0) {

        const updatedResume: IResume = {
          ...resumeData,
          languages: updatedLanguages,
        };

        setResumeData(updatedResume);
        localStorage.setItem("resumeData", JSON.stringify(updatedResume));

        setAddLangs({
          id: 0,
          language: '',
          proficiency: ''
        });

        if (langId > 0) {
          toast.success(t("Language updated successfully"));
        } else {
          toast.success(t("Language added successfully"));
        }
        setLangId(0);
      }

    } catch (error) {
      logError('Skills.addLanguage', error);
      toast.error(getErrorMessage(error, t("Failed to add language")));
    }
  };

  return (
    <div
      className={`overflow-y-auto hide-scrollbar min-h-screen w-full transition-colors duration-500 ${isDark ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"
        }`}
    >
      {loading &&
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-100'>
          <MattlobSpinner variant="orbit" size="md" color="white" />
        </div>}
      <div className="grid grid-cols-12 h-full">
        <div className="col-span-2">
          <SideBar />
        </div>

        <div className="lg:col-span-10 col-span-12 p-10">
          {/* Header */}
          <div className="flex justify-between mt-10 lg:mt-0">
            <div className="mb-6">
              <h1
                className={`lg:text-4xl font-bold mb-1 ${isDark ? "text-white" : "text-sky-700"
                  }`}
              >
                {t("Now, what are your skills?")}
              </h1>
              <p
                className={`lg:text-sm text-xs w-45 lg:w-full ${isDark ? "text-gray-300" : "text-gray-600 text-sky-700"
                  }`}
              >
                {t("Choose the skills appropriate for the job: technical, personal, and computer skills")}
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
                    className={`flex gap-1 text-sm p-2 shadow-md transition-all transform hover:shadow-lg duration-500 ${isDark
                      ? "bg-gray-800 text-sky-400"
                      : "bg-white text-[#0069a8]"
                      }`}
                  >
                    <LogOut size={18} />
                    <p>{t("signOut")}</p>
                  </div>
                }
              />
            </div>
          </div>

          {/* Skills Section */}
          <MultiSelectDropdown
            opened={isOpen}
            setOpened={setIsOpen}
            onChange={handleSkillSelect}
            selectedValues={skills}
            value={searchTerm}
            options={availableSkills}
            loading={loadingSkills}
            labelKey={lang === "en" ? "en_name" : lang === "fr" ? "fr_name" : lang === "de" ? "de_name" : "ar_name"}
            divContent={
              <>
                <div
                  className={`py-2 ${isDark ? "border-gray-700" : "border-gray-200"
                    }`}
                >
                  <div className="relative">
                    <Search
                      size={16}
                      className={`absolute left-3 top-3 ${isDark ? "text-gray-400" : "text-gray-400"
                        }`}
                    />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSearchTerm(value);
                        getFilteredSkills(value);
                      }}
                      placeholder={t("Find your skills...")}
                      className={`w-full pl-10 pr-3 py-2 text-sm border-b focus:outline-none transition-colors ${isDark
                        ? "bg-gray-800 border-gray-600 text-gray-100 focus:border-sky-500 placeholder-gray-400"
                        : "border-gray-300 focus:border-sky-500 text-gray-900"
                        }`}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              </>
            }
            selectedValuesContent={
              skills?.length > 0 ? (
                <div className="flex flex-wrap gap-2 text-sm">
                  {skills.map((skill, index) => (
                    <div
                      key={index}
                      className={`flex items-center px-2 py-1 shadow-md transition-colors ${isDark
                        ? "bg-gray-800 text-white"
                        : "bg-gray-100 text-gray-700"
                        }`}
                    >
                      <span className="mr-2 font-bold">
                        {lang === "en" ? skill.en_name : lang === "fr" ? skill.fr_name : lang === "de" ? skill.de_name : skill.ar_name}
                      </span>
                      <button
                        onClick={() => deleteSkill(skill)}
                        className="text-gray-500 hover:text-red-500 transition-colors p-0 bg-transparent border-none"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={`font-poppins text-sm font-semibold ${isDark
                  ? "text-white"
                  : "text-gray-700"
                  }`}>
                  {t("No skills added yet!")}
                </p>
              )
            }
            setValue={setSearchTerm}
          />
          <div className="grid grid-cols-12 mt-10 gap-5">
            <div className="lg:col-span-5 col-span-12">
              <Select
                label={t("Select language")}
                onChange={(e) => handleChangeLang("language", e.target.value)}
                errorMessage={langErrors.language}
                value={addLangs.language}
                oneValue={
                  <>
                    {languages.map((state, index) => {
                      return <option key={index}>{state.label}</option>;
                    })}
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-5 col-span-12">
              <Select
                label={t("Language proficiency")}
                onChange={(e) => handleChangeLang("proficiency", e.target.value)}
                errorMessage={langErrors.proficiency}
                value={addLangs.proficiency}
                oneValue={
                  <>
                    {langProfs.map((state, index) => {
                      return <option key={index}>{t(state)}</option>;
                    })}
                  </>
                }
                className={`w-full border rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark
                  ? "bg-gray-800 border-gray-700 text-gray-100"
                  : "bg-white border-gray-300 text-black"
                  }`}
              />
            </div>
            <div className="lg:col-span-2 col-span-12 flex justify-center items-center lg:py-5">
              <Button
                btnContentClassname="p-0"
                onClick={addLang}
                buttonContent={
                  <div
                    title={langId > 0 ? "Update Language" : "Add Language"}
                    className="bg-indigo-600 hover:scale-110 hover:shadow-md transition-all duration-700 p-2 flex justify-center rounded-full text-center text-white"
                  >
                    <p>{langId > 0 ? <Edit /> : <PlusCircle />}</p>
                  </div>
                }
              />
            </div>

            {resumeData?.languages
              ?.filter((lang) =>
                !sampleResume.resume?.languages?.some(
                  (sample) =>
                    JSON.stringify({ ...sample, id: undefined }) ===
                    JSON.stringify({ ...lang, id: undefined })
                )
              )
              .map((lang, index) => {
                return (
                  <div key={index} className="group lg:col-span-4 col-span-12">
                    <div
                      className={`rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 p-6 ${isDark
                        ? "bg-gray-800 border-gray-700 hover:border-sky-700"
                        : "bg-white border-gray-100 hover:border-gray-200"
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <Globe className="w-5 h-5 text-white" />
                          </div>

                          <div className="flex-1">
                            <h3
                              className={`font-semibold text-lg mb-1 ${isDark ? "text-gray-100" : "text-gray-800"
                                }`}
                            >
                              {t(`${lang.language}`)}
                            </h3>
                            <div className="flex items-center space-x-3">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium border ${getProficiencyColor(
                                  t(lang.proficiency!)
                                )}`}
                              >
                                {t(lang.proficiency!)}
                              </span>
                              <span
                                className="text-amber-400 text-sm"
                                title={`${t(lang.proficiency!)} level`}
                              >
                                {getProficiencyIcon(t(lang.proficiency!))}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                          <Button
                            btnContentClassname="p-2 hover:bg-green-50 rounded-lg transition-colors duration-200"
                            className="flex items-center justify-center"
                            buttonContent={
                              <Pen
                                onClick={() => getLangById(lang.id!)}
                                className="text-green-600 hover:text-green-700 cursor-pointer"
                                size={16}
                              />
                            }
                          />
                          <Button
                            btnContentClassname="p-2 hover:bg-red-50 rounded-lg transition-colors duration-200"
                            className="flex items-center justify-center"
                            buttonContent={
                              <Trash2
                                color="#dc2626"
                                size={16}
                                onClick={() => deleteEdu(lang.id!)}
                                className="hover:text-red-700 cursor-pointer"
                              />
                            }
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Preview Modal */}
        {showPreview && (
          <div
            onClick={() => setShowPreview(!showPreview)}
            className="fixed inset-0 bg-gray-900/75 z-50 flex justify-center animate__animated animate__fadeIn"
          >
            <div
              className={`lg:scale-100 scale-60 w-180 mt-4 animate__animated animate__fadeInUp max-h-180 rounded-xl overflow-hidden ${isDark ? "bg-gray-800" : "bg-white"
                }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end p-5">
                <X
                  className={`hover:text-red-500 cursor-pointer ${isDark ? "text-sky-400" : "text-sky-700"
                    }`}
                  onClick={() => setShowPreview(!showPreview)}
                />
              </div>
              <div className="py-5 max-h-150 overflow-y-auto hide-scrollbar rounded flex justify-center">
                <TemplatePreview
                  selectedTempId={tempId}
                  resume={{ ...sampleResume.resume, ...resumeData }}
                  color={resumeColor}
                  scale={0.7}
                />
              </div>
            </div>
          </div>
        )}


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

}

export default Skills
