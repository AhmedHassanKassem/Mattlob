import { ArrowRight, Sparkles, Star, Play, X } from "lucide-react"

import { useSelector } from "react-redux"
import { RootState } from "../../Redux/store"
import { useTranslation } from "react-i18next"
import Workflow from "./CirclePath"
import CVSteps from "./CVSteps"
import OpportunitiesSection from "../../Containers/HomeSlider"
import ScrollAnimation from "../ScrollAnimation/ScrollAnimation"
import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { axiosInst } from "../../axios/axios"
import { ITraining } from "../../Interfaces/interface"
import ScrollToTop from "../ScrollToTop/ScrollToTop"
import { logError } from "../../Utils/errors"

const Home = () => {
  const navigate = useNavigate()
  const [showVideo, setShowVideo] = useState(false)
  const [link, setLink] = useState("")
  const { t } = useTranslation()
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const token = useSelector((state: RootState) => state.token.token)
  const [courses, setCourses] = useState<ITraining[]>([])
  const lang = useSelector((state: RootState) => state.lang.lang)
  const [status, setStatus] = useState<"loading" | "ready" | "notfound">("loading");

  const getCourses = async () => {
    try {
      const res = await axiosInst.get("/api/Home/GetLastCourses", {
        headers: {
          'Content-Type': `application/json`,
          'Language': `${lang}`,
        }
      })
      if (res.status === 200) {
        setCourses(res.data.data)
      }
    } catch (error) {
      logError('Home.getCourses', error);
      setCourses([])
    }
  }

  useEffect(() => {
    getCourses()
    getVideoModal()
  }, [])

  const latestCourses = courses.slice(0, 3)




  /// home video modal

  const embedLink = link?.replace(
    /https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/,
    "https://player.vimeo.com/video/$1"
  );

  useEffect(() => {
    if (embedLink === undefined || embedLink === null) {
      setStatus("loading");
    } else if (embedLink.trim() === "") {
      setStatus("notfound");
    } else if (embedLink.includes("http")) {
      setStatus("ready");
    } else {
      setStatus("notfound");
    }
  }, [embedLink]);

  const getVideoModal = async () => {
    const getVidModal = sessionStorage.getItem('dismissVid')
    try {
      const res = await axiosInst.get(`/api/Home/GetPromoByType?type_id=${1}`, {
        headers: {
          'Content-Type': `application/json`,
          'Language': `${lang}`,
        }
      })
      if (res.status === 200) {
        setLink(res.data.data.link)
        if(getVidModal === null){
          setShowVideo(true)
        }     
      }
    } catch (error) {
      logError('Home.getVideoModal', error);
      setStatus("notfound")
    }
  }
  const handleDismissVideo = ()=>{
    setShowVideo(false)
    sessionStorage.setItem('dismissVid' , showVideo.toString())
  }
  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? "bg-gray-900 text-white" : "bg-gradient-to-b from-sky-50 via-white to-sky-50 text-gray-900"}`}>
      {showVideo ? (
        <div
          onClick={handleDismissVideo}
          className="fixed inset-0 bg-gray-900/90 z-50 flex justify-center animate__animated animate__fadeIn"
        >
          <div
            className={`mt-4 animate__animated animate__fadeInUp  rounded-xl ${isDark ? "bg-gray-800" : ""
              }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end py-1" title={t("Close")}>
              <X
                className={`text-gray-500 hover:scale-112 hover:text-red-500 bg-white/80 p-1 rounded-full`}
                size={30}

                onClick={handleDismissVideo}
              />
            </div><h3 className="text-white text-4xl text-center py-5">Welcome to Mattlob</h3>
            <div className="rounded-2xl w-180  overflow-hidden  ">
              <div className="relative aspect-video bg-black group">


                {status !== "loading" && (
                  <div className="absolute left-0 right-0 flex items-center justify-center min-h-[450px]">
                    <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                  </div>
                )}

                {status === "ready" && (
                  <div className="relative w-full h-full min-h-[450px]">

                    <iframe

                      src={embedLink}
                      width="100%"
                      height="100%"
                      allow="autoplay; fullscreen;"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}

                {status === "notfound" && (
                  <div className="text-white text-center flex flex-col items-center justify-center gap-2 min-h-[500px] text-sm">
                    <img src="/notFoundVid.png" alt="notFoundVid" width={80} />
                    <div>{t("Video not found")}</div>
                  </div>
                )}



              </div>
            </div>
          </div>
        </div>
      ) : null}

      <OpportunitiesSection />

      {/* About Section 1: Resume Builder */}
      

      {/* Workflow Section */}
      <ScrollAnimation animation="fade-up" delay={100}>
        <section className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-800/30" : "bg-sky-50/30"}`}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">{t("HowMattlobWorks")}</h2>
            </div>
            <div className="">
              <Workflow />
            </div>
          </div>
        </section>
      </ScrollAnimation>

      {/* About Section 2: Training */}
      <ScrollAnimation animation="fade-up" delay={100}>
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
            <div className={`flex-1 ${lang === 'ar' ? 'md:order-2' : 'md:order-1'}`}>
              <img src="/illustrations/training.png" alt="Training" className="w-full max-w-lg mx-auto transform hover:scale-105 transition-transform duration-500" />
            </div>
            <div className={`flex-1 space-y-6 ${lang === 'ar' ? 'text-right' : 'text-left'} ${lang === 'ar' ? 'md:order-1' : 'md:order-2'}`}>
              <span className="text-sky-500 font-bold tracking-wider uppercase text-sm">{t("Career Growth")}</span>
              <h2 className="text-4xl font-bold leading-tight">{t("Training Section Title")}</h2>
              <p className={`text-lg leading-relaxed ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                {t("Training Section Desc")}
              </p>
              <Link to={`/courses?lang=${lang}`} className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition-all shadow-lg hover:shadow-sky-500/30">
                {t("browse_courses")}
                <Play size={18} fill="white" />
              </Link>
            </div>
          </div>
        </section>
      </ScrollAnimation>

      

      {/* About Section 3: Recruitment */}
      <ScrollAnimation animation="fade-up" delay={100}>
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
            <div className={`flex-1 ${lang === 'ar' ? 'md:order-1' : 'md:order-2'}`}>
              <img src="/illustrations/recruitment.png" alt="Recruitment" className="w-full max-w-lg mx-auto transform hover:scale-105 transition-transform duration-500" />
            </div>
            <div className={`flex-1 space-y-6 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <span className="text-sky-500 font-bold tracking-wider uppercase text-sm">{t("Get Hired")}</span>
              <h2 className="text-4xl font-bold leading-tight">{t("Recruitment Section Title")}</h2>
              <p className={`text-lg leading-relaxed ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                {t("Recruitment Section Desc")}
              </p>
              <Link to={`/login?lang=${lang}`} className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition-all shadow-lg hover:shadow-sky-500/30">
                {t("signUp")}
                <Sparkles size={18} />
              </Link>
            </div>
          </div>
        </section>
      </ScrollAnimation>
<ScrollAnimation animation="fade-up" delay={100}>
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
            <div className={`flex-1 ${lang === 'ar' ? 'md:order-1' : 'md:order-2'}`}>
              <img src="/illustrations/resume_builder.png" alt="Resume Builder" className="w-full max-w-lg mx-auto transform hover:scale-105 transition-transform duration-500" />
            </div>
            <div className={`flex-1 space-y-6 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>
              <span className="text-sky-500 font-bold tracking-wider uppercase text-sm">{t("Stand Out")}</span>
              <h2 className="text-4xl font-bold leading-tight">{t("Resume Section Title")}</h2>
              <p className={`text-lg leading-relaxed ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                {t("Resume Section Desc")}
              </p>
              <Link to={`/build-resume/select-resume?lang=${lang}`} className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-white rounded-xl font-semibold hover:bg-sky-700 transition-all shadow-lg hover:shadow-sky-500/30">
                {t("Create Resume Now")}
                <ArrowRight className={`${lang === 'ar' ? 'rotate-180' : ''}`} size={20} />
              </Link>
            </div>
          </div>
        </section>
      </ScrollAnimation>

      {/* CV Creation Steps */}
      <CVSteps />
      {/* Latest Courses Section */}
      <ScrollAnimation animation="fade-up" delay={100}>
        <section className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-800/30" : "bg-sky-50/30"}`}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">{t("Latest Courses")}</h2>
              <p className={`text-xl ${isDark ? "text-gray-300" : "text-gray-600"}`}>
                {t("Explore our collection of premium courses taught by Mattlob")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestCourses.map((course: ITraining, index: number) => (
                <div
                  key={index}
                  onClick={() => {
                    if (token) {
                      navigate(`/courses/${course.id}?lang=${lang}`);
                    } else {
                      navigate(`/login?lang=${lang}`);
                    }
                  }}
                  className={`group relative rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl cursor-pointer ${isDark ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-100"}`}
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={course.image && course.image.length > 0
                        ? `${axiosInst.defaults.baseURL}${course.image}`
                        : "./No_Image_Available.jpg"}
                      onError={(e) => { e.currentTarget.src = "./No_Image_Available.jpg"; }}
                      alt={course.en_name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    {/* Hover Overlay with Play Button */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="w-16 h-16 bg-sky-600 rounded-full flex items-center justify-center shadow-2xl transform scale-75 group-hover:scale-100 transition-transform duration-300">
                        <Play size={32} fill="white" className="ml-1 text-white border-0" strokeWidth={0} />
                      </div>
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    {course.rate! > 0 && (
                      <div className="absolute top-4 right-4 bg-yellow-500 text-black px-2 py-1 rounded-full flex items-center gap-1 font-bold text-sm z-10">
                        <Star size={14} fill="black" stroke="0" />
                        {course.rate}
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link to={`/courses?lang=${lang}`} className="inline-flex items-center gap-2 text-sky-600 font-bold hover:gap-4 transition-all">
                {t("View All Courses")}
                <ArrowRight className={`${lang === 'ar' ? 'rotate-180' : ''}`} />
              </Link>
            </div>
          </div>
        </section>
      </ScrollAnimation>

      {/* Footer */}
      <ScrollAnimation animation="fade" delay={100}>
        <footer className={`py-12 px-4 sm:px-6 lg:px-8 border-t ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <h3 className="font-bold text-lg mb-4">{t("Mattlob")}</h3>
                <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  {t("Build your professional resume in minutes")}
                </p>
              </div>
              <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <h4 className="font-semibold mb-4">{t("Product")}</h4>
                <ul className={`space-y-2 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  <li><Link to="/templates" className="hover:text-sky-600 transition">{t("Templates")}</Link></li>
                  <li><Link to="/features" className="hover:text-sky-600 transition">{t("Features")}</Link></li>
                  <li><Link to="/pricing" className="hover:text-sky-600 transition">{t("Pricing")}</Link></li>
                </ul>
              </div>
              <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <h4 className="font-semibold mb-4">{t("Company")}</h4>
                <ul className={`space-y-2 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  <li><Link to="/about" className="hover:text-sky-600 transition">{t("About")}</Link></li>
                  <li><Link to="/blog" className="hover:text-sky-600 transition">{t("Blog")}</Link></li>
                  <li><Link to="/contact-us" className="hover:text-sky-600 transition">{t("Contact")}</Link></li>
                </ul>
              </div>
              <div className={`${lang === 'ar' ? 'text-right' : 'text-left'}`}>
                <h4 className="font-semibold mb-4">{t("Legal")}</h4>
                <ul className={`space-y-2 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  <li><Link to="/privacy" className="hover:text-sky-600 transition">{t("Privacy")}</Link></li>
                  <li><Link to="/terms" className="hover:text-sky-600 transition">{t("Terms")}</Link></li>
                </ul>
              </div>
            </div>
            <div className={`pt-8 border-t text-center text-sm ${isDark ? "border-gray-700 text-gray-400" : "border-gray-200 text-gray-600"}`}>
              <p>&copy; {t("2025 Mattlob. All rights reserved.")}</p>
            </div>
          </div>
        </footer>
      </ScrollAnimation>
      <ScrollToTop />
    </div>
  )
}

export default Home