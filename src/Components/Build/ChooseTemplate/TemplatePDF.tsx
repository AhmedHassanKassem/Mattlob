import { FC } from "react";
import { tempProps } from "../../../Interfaces/interface";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/store";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import SideBar from "../../../Containers/SideBar";
import { templates } from "./TempCompArr";

const TemplatePDF: FC<tempProps> = () => {

  const resumeData = localStorage.getItem("resumeData")
    ? JSON.parse(localStorage.getItem("resumeData")!)
    : {};
  const resumeColor = localStorage.getItem("color")
  const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang)
  const { t } = useTranslation()

  const tempId = Number(localStorage.getItem("tempId"));
  // Find the selected template type (Component), start with default if not found
  const SelectedTemplate = templates.find((t) => t.id === tempId)?.type || templates[0].type;

  return (
    <div className="grid grid-cols-12  via-purple-500 to-pink-500 ">
      {/* Sidebar */}
      <div className="col-span-12 lg:col-span-2 no-print">
        <SideBar />
      </div>

      {/* Main Content */}
      <div className="col-span-12 lg:col-span-10 p-4 lg:p-3 mb-20">
        <div className="max-w-4xl mx-auto">
          {/* Header Section with Download Buttons */}
          <div className="no-print mb-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6  border border-white/20 bg-gradient-to-r from-blue-500 to-blue-600 text-white  rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-white">
                <h1 className="text-3xl font-bold mb-2">{t("Your Professional CV", { lng: resumeLang })}</h1>
                <p className="text-white/80">{t("Download or print your resume in your preferred format", { lng: resumeLang })}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 bg-white text-indigo-600 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-all hover:shadow-lg hover:scale-105 active:scale-95"
                >
                  <Download className="w-5 h-5" />
                  {t("Download", { lng: resumeLang })}
                </button>
              </div>
            </div>
          </div>
          <div className="no-print text-center col-span-12">
            <div className="inline-block bg-white/10 backdrop-blur-lg rounded-xl px-6  border border-white/20">
              <p className=" text-sky-700 text-sm flex items-center gap-2 justify-center">
                <span className="text-2xl">💡</span>
                <span>
                  <strong className="mx-1">{t("Pro tip", { lng: resumeLang })}:</strong> {t("Use", { lng: resumeLang })}<kbd className="px-1 py-1 bg-white/20 rounded">Ctrl+P</kbd>
                  <strong className="mx-1">{t("on Windows", { lng: resumeLang })}</strong>
                  <span className="mx-1">{t("Or", { lng: resumeLang })}</span>
                  <kbd className="py-1 bg-white/20 rounded">Cmd+P</kbd>
                  <strong className="mx-1"> {t("on Mac", { lng: resumeLang })} </strong>
                  {t("for quick printing", { lng: resumeLang })}
                </span>
              </p>
            </div>
          </div>
          <div className="">
            <div className="bg-white">
              <SelectedTemplate resume={resumeData} accentColor={resumeColor!} isEditable={true} resumeLang={resumeLang!} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TemplatePDF;