import { useEffect, useState } from 'react';
import CheckboxAdvanced from '../../../Containers/AnimateChekbox';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../Redux/store';
import { useTranslation } from 'react-i18next';
import { sampleResume } from './TemplatePreview';
import { Check } from 'lucide-react';
import { templates, colorOptions } from './TempCompArr';
import { setFoundCv } from '../../../Redux/Slices/foundCv';
import SelectBar from '../../../Containers/SelectBar';
import { IResume } from '../../../Interfaces/interface';

// Choose component:
const Choose = () => {
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [withColmun, setWithCoumn] = useState(false);
  const [withImg, setWithImg] = useState(false);
  const [temps, setTemps] = useState(templates);

  const isDark = useSelector((state: RootState) => state.isDark.isDark);
  const findCv = useSelector((state: RootState) => state.foundCv.localStorageCv);
  const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang);
  const { t } = useTranslation();
  const dispatch: AppDispatch = useDispatch();

  useEffect(() => {
    const tempId = Number(localStorage.getItem("tempId"));
    const color = localStorage.getItem("color");
    if (tempId) {
      setSelectedTemplate(tempId);
      setSelectedColor(color || "");
    }
  }, []);

  useEffect(() => {
    let matchedTemplate = templates;
    if (withColmun || withImg) {
      matchedTemplate = templates.filter(t => {
        if (withColmun && !t.withColumn) return false;
        if (withImg && !t.withImage) return false;
        return true;
      });
    }
    setTemps(matchedTemplate);
  }, [withColmun, withImg]);

  const selectTemp = (template: any) => {
    const tryParseJSON = (data: any, fallback: any) => {
      if (!data) return fallback;
      try {
        return typeof data === "string" ? JSON.parse(data) : data;
      } catch {
        return fallback;
      }
    };

    const heading = tryParseJSON(findCv?.heading, {});
    const experience = tryParseJSON(findCv?.work_History, []);
    const education = tryParseJSON(findCv?.education, []);
    const skills = tryParseJSON(findCv?.skills, []);
    const languages = tryParseJSON(findCv?.languages, []);

    const fullName = heading?.name?.trim?.().split(" ") ?? [];
    const first_name = fullName[0] || "";

    const fullResume: IResume = {
      full_name: first_name,
      city: heading?.city || "",
      country: heading?.country || "",
      phone: heading?.phone || "",
      email: heading?.email || "",
      summary: heading?.summary || "",
      work_History: Array.isArray(experience) ? experience : [],
      skills: Array.isArray(skills) ? skills : [],
      languages: Array.isArray(languages) ? languages : [],
      education: Array.isArray(education) ? education : [],
    };

    dispatch(setFoundCv(findCv || {}));
    localStorage.setItem("resumeData", JSON.stringify(fullResume));
    localStorage.setItem("tempId", template.id.toString());
    localStorage.setItem("color", findCv?.color || selectedColor || "#000");

    setSelectedTemplate(template.id);
    setSelectedColor(findCv?.color || selectedColor || "#000");
  };

  const setColor = (templateId: number, colorCode: string) => {
    setSelectedTemplate(templateId);
    setSelectedColor(colorCode);
    localStorage.setItem('color', colorCode);
  };

  const handlChange = (name: string, checked: boolean) => {
    if (name === "withColumn") setWithCoumn(checked);
    if (name === "withImg") setWithImg(checked);
  };

  return (
    <div
      className={`w-full mx-auto py-10 px-6 transition-colors duration-300 ${isDark ? "bg-gray-900 text-white" : "bg-white text-black"
        }`}
    >
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold">
          {t("Choose your favourite template")}
        </h1>
        <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
          {t("Choose a design from the ones shown below to get started")}
        </p>
      </div>

      <div className="lg:flex gap-10 block">
        {/* Filter Panel */}
        <div className="text-sm min-w-[150px] lg:block flex justify-evenly">
          <div className="mb-6">
            <h2 className="font-semibold mb-2">{t("headShot")}</h2>
            <label className="flex items-center gap-2 mb-1 cursor-pointer">
              <CheckboxAdvanced
                checked={withImg}
                onChange={() => handlChange("withImg", !withImg)}
              />
              {t("withPhoto")}
            </label>
          </div>

          <div>
            <h2 className="font-semibold mb-2">{t("columns")}</h2>
            <label className="flex items-center gap-2 mb-1 cursor-pointer">
              <CheckboxAdvanced
                checked={withColmun}
                onChange={() => handlChange("withColumn", !withColmun)}
              />
              {t("withColumn")}
            </label>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="w-full">
          <div className="grid grid-cols-12 gap-6 pb-32">
            {temps?.map((Template: any, index: number) => (
              <div
                key={index}
                dir="ltr"
                className={`relative lg:col-span-4 sm:col-span-6 md:col-span-6 col-span-12 h-auto p-2 mb-20 transition-all duration-300 cursor-pointer w-80 flex flex-col items-center justify-between ${selectedTemplate === Template.id
                  ? "ring-2 ring-sky-500 ring-offset-4 scale-[1.02] shadow-2xl z-10"
                  : ""
                  }`}
                onClick={() => selectTemp(Template)}
              >
                {/* Selected Badge */}
                {selectedTemplate === Template.id && (
                  <div className="absolute -top-3 -right-3 bg-sky-500 text-white p-2 rounded-full shadow-lg z-20 animate-in fade-in zoom-in duration-300">
                    <Check size={10} strokeWidth={3} />
                  </div>
                )}

                {/* Preview Box - Inlined direct rendering for decoupling */}
                <div
                  className="relative overflow-y-auto scrollbar-hide bg-white shadow-inner border border-gray-100 rounded-lg w-full"
                  style={{
                    maxHeight: "400px",
                    height: "auto",
                    minHeight: "200px",
                  }}
                >
                  <div
                    style={{
                      zoom: 0.38,
                      width: "800px",
                    }}
                  >
                    <Template.type
                      resume={sampleResume.resume}
                      resumeLang={resumeLang}
                      accentColor={selectedTemplate === Template.id ? selectedColor : "#000"}
                      isEditable={false}
                    />
                  </div>
                </div>

                {/* Color dots */}
                <div className="flex gap-2 justify-center mt-3">
                  {Template.id === selectedTemplate && colorOptions.map(({ css, code }) => (
                    <div
                      key={code}
                      className={`w-4 h-4 rounded-full cursor-pointer border-2 border-white shadow-md transition-transform hover:scale-110 ${css} ${selectedColor === code ? "ring-2 ring-sky-600 ring-offset-2 scale-110" : "hover:shadow-lg"
                        }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setColor(Template.id, code);
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}

            {temps.length === 0 && (
              <div className="col-span-12 text-center py-10">
                <p className="text-xl text-gray-500">{t("No templates match your filters")}</p>
              </div>
            )}
          </div>
          <SelectBar selected={selectedTemplate > 0} selectedTemp={selectedTemplate} />
        </div>
      </div>
    </div>
  );
};

export default Choose;