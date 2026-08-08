import { Menu, X, Moon, Sun, LogOut, Globe, User } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { AppDispatch, RootState } from "../../Redux/store"
import { useDispatch, useSelector } from "react-redux"
import { setIsDarkState } from "../../Redux/Slices/isDarkSlice"
import { setLangSlice } from "../../Redux/Slices/langSlice"
import { useTranslation } from "react-i18next"
import i18n from "../../i18n"
import { clearFoundUser } from "../../Redux/Slices/userSlice"
import { removeCookie } from "../../Utils/cookies"
import { axiosInst } from "../../axios/axios"
import { getUserProfileAction } from "../../Redux/GetUserProfile/getUserProfileAction"
import { logError } from "../../Utils/errors"

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [imgUrl, setImgUrl] = useState("")
  const token = useSelector((state: RootState) => state.token.token)
  const isDark = useSelector((state: RootState) => state.isDark.isDark)
  const profile = useSelector((state: RootState) => state.profile.profile)
  const currentLang = useSelector((state: RootState) => state.lang.lang)
  const dispatch: AppDispatch = useDispatch()
  const user = useSelector((state: RootState) => state.user.localStorageUser)
  const { t } = useTranslation()
  const location = useLocation()

  // Detect if we are on the home page or root
  const isHomePage = location.pathname === '/home' || location.pathname === '/' || location.pathname === '/index.html'

  // Scroll detection for navbar effects
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])
  useEffect(() => {
    dispatch(getUserProfileAction(token))
  }, [dispatch , token])
  useEffect(() => {
    if(profile){
       setImgUrl(profile.data?.user_image.path)
    }
  }, [profile])

  const handleToggle = () => {
    !isDark ? localStorage.setItem("DarkMode", "on") : localStorage.setItem("DarkMode", "off")
    dispatch(setIsDarkState(!isDark))
  }

  const handleToggleLang = () => {
    const newLang = currentLang === "en" ? "ar" : "en";
    const nowUrl = new URL(window.location.href);
    nowUrl.searchParams.set("lang", newLang);
    window.history.replaceState({}, "", nowUrl.toString());

    dispatch(setLangSlice(newLang));
    i18n.changeLanguage(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === "en" ? "ltr" : "rtl";
    document.body.classList.remove("en", "ar");
    document.body.classList.add(newLang);
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    let lang = url.searchParams.get("lang") || localStorage.getItem("lang") || "ar";

    if (!url.searchParams.get("lang")) {
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.toString());
    }

    localStorage.setItem("lang", lang);
    dispatch(setLangSlice(lang));

    Promise.all([
      i18n.changeLanguage(lang),
      document.fonts.ready
    ]).then(() => {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
      document.body.classList.remove("en", "ar");
      document.body.classList.add(lang);
    }).catch((error) => {
      logError("Navbar.changeLanguage", error);
    });
  }, []);

  const handleLogout = () => {
    removeCookie('token')
    localStorage.clear()
    dispatch(clearFoundUser())
    window.location.href="/"
  }

  return (
    <div className="no-print">
      {/* Dynamic Navbar based on route */}
      <nav
        className={`fixed left-0 right-0 z-50 transition-all duration-500 ease-out ${isHomePage ? 'top-0' : 'top-0'
          }`}
      >
        <div className={`${isHomePage ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5' : 'w-full'}`}>
          <div
            className={`
              relative transition-all duration-500 ease-out p-1
              ${isHomePage
                ? `rounded-4xl px-6 py-2 ${isDark
                  ? `bg-slate-900/80 ${scrolled ? 'shadow-2xl shadow-slate-900/50' : 'shadow-xl shadow-slate-900/30'}`
                  : `bg-white ${scrolled ? 'shadow-2xl shadow-gray-900/10' : 'shadow-xl shadow-gray-900/5'}`
                }`
                : `px-4 sm:px-8 ${isDark
                  ? `bg-slate-900 ${scrolled ? 'shadow-lg border-b border-slate-700/50' : ''}`
                  : `bg-white ${scrolled ? 'shadow-lg border-b border-gray-100' : ''}`
                }`
              }
              backdrop-blur-xl backdrop-saturate-150
              ${isHomePage ? `border ${isDark ? 'border-slate-700/50' : 'border-gray-200/50'}` : ''}
            `}
          >
            <div className="flex justify-between items-center">
              {/* Logo */}
              <div className="flex-shrink-0">
                <Link to={`/home?lang=${currentLang}`} className="flex items-center gap-3 group">
                  <div className="relative">
                    <div className={`absolute inset-0 rounded-full blur-lg transition-all duration-300 ${isDark ? 'bg-sky-700/20 group-hover:bg-sky-700/30' : 'bg-sky-700/10 group-hover:bg-sky-700/20'
                      }`}></div>
                    <img
                      src={isDark ? "/logoWhite.png" : "/logoBlue.png"}
                      alt="logo"
                      className="relative w-10 sm:w-12 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6"
                    />
                  </div>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-6">
                {user && user.name ? (
                  <>
                    {/* User Dropdown */}
                    <div className="group relative z-50">
                      <div className="flex items-center gap-3 px-4 py-1 rounded-xl bg-gradient-to-r bg-sky-100 border border-sky-500/20 cursor-pointer transition-all duration-300 hover:shadow-md">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-lg ${isDark ? "bg-sky-700 text-white" : "bg-sky-700 text-white"
                          }`}>
                        {profile?.data?.user_image ? (
                <img src={profile?.data?.user_image?.base64Image
                  ? `data:image/${profile?.data?.user_image.fileExtension?.replace('.', '') || 'jpeg'};base64,${profile?.data?.user_image?.base64Image}`
                  : (imgUrl ? `${axiosInst.defaults.baseURL}${imgUrl}` : '')} alt={profile.name} className="w-full rounded-full h-full object-cover" />
              ) : (
                <span>{profile?.data?.name?.split(' ').map((n: any[]) => n[0]).join('').toUpperCase()}</span>
              )}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-medium opacity-70">{t("HiThere")}</span>
                          <span className="text-sm font-bold">{user.name.split(" ")[0]}</span>
                        </div>
                      </div>

                      {/* Dropdown Menu */}
                      <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden transform opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 origin-top-right invisible group-hover:visible">
                        <div className="py-1">


                          {String(user.role_id) === "2" ? <a
                            href={`/cprofile/${user.user_id}?lang=${currentLang}`}
                            className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-sky-600 transition-colors"
                          >
                            <User className="w-4 h-4" />
                            {t("My Profile")}
                          </a>
                            : <a
                              href={`/profile/${user.user_id}?lang=${currentLang}`}
                              className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-sky-600 transition-colors"
                            >
                              <User className="w-4 h-4" />
                              {t("My Profile")}
                            </a>}


                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            {t("signOut")}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="flex items-center gap-2">
                      {user && (
                        <>
                          <Link
                            to={`/build-resume/myresumes?lang=${currentLang}`}
                            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 ${isDark
                              ? "hover:bg-slate-800 text-gray-200 "
                              : "hover:bg-gray-100 text-gray-700 "
                              }`}
                          >
                            {t("MyResume")}
                          </Link>
                          <Link
                            to={`/build-resume/select-resume?lang=${currentLang}`}
                            className="px-5 py-2.5 rounded-xl font-medium bg-gradient-to-r bg-sky-700 text-white hover:from-sky-600 hover:to-cyan-600 shadow-lg hover:shadow-xl  transition-all duration-300 transform hover:scale-105"
                          >
                            {t("BuildResume")}
                          </Link>
                        </>
                      )}
                      <Link
                        to={`/courses?lang=${currentLang}`}
                        className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 ${isDark
                          ? "hover:bg-slate-800 text-gray-200 hover:shadow-lg hover:shadow-slate-700/50"
                          : "hover:bg-gray-100 text-gray-700 hover:shadow-lg hover:shadow-gray-200/50"
                          }`}
                      >
                        {t("courses")}
                      </Link>
                    </div>
                  </>
                ) : (
                  <><Link
                    to={`/login?lang=${currentLang}`}
                    className="px-6 py-2.5 rounded-full font-medium bg-gradient-to-r bg-sky-700 text-white hover:shadow-sky-700/30 hover:shadow-xl shadow-lg hover:shadow-lg shadow-sky-700/30 hover:shadow-sky-500/50 transition-all duration-300 transform hover:scale-105"
                  >
                    {t("signIn")}
                  </Link><Link
                    to={`/register?lang=${currentLang}`}
                    className="px-6 py-2.5 rounded-full font-medium bg-white text-black hover:from-sky-600 hover:to-cyan-600 shadow-lg hover:shadow-xl shadow-gray-500/30 hover:shadow-gray-500/50 transition-all duration-300 transform hover:scale-105"
                  >
                      {t("signUp")}
                    </Link></>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleToggleLang}
                    title="Change language"
                    className={`p-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${isDark
                      ? "bg-slate-800 text-white hover:bg-slate-700 hover:shadow-lg hover:shadow-slate-700/50"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-lg hover:shadow-gray-200/50"
                      }`}
                  >
                    <Globe size={18} className="transition-transform duration-300 hover:rotate-12" />
                    <span className="hidden xl:block text-sm font-semibold" style={{ fontFamily: `${currentLang === "ar" ? 'Poppins, sans-serif' : 'ArabicFont, sans-serif'}` }}>
                      {t("english")}
                    </span>
                  </button>

                  <button
                    onClick={handleToggle}
                    className={`p-3 rounded-xl transition-all duration-300 ${isDark
                      ? "bg-slate-800 text-yellow-400 hover:bg-slate-700 hover:shadow-lg hover:shadow-yellow-400/20"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-lg hover:shadow-gray-200/50"
                      }`}
                  >
                    {isDark ? <Sun size={20} className="transition-transform duration-300 hover:rotate-180" /> : <Moon size={20} className="transition-transform duration-300 hover:-rotate-12" />}
                  </button>
                </div>
              </div>

              {/* Mobile Menu Button & Controls */}
              <div className="lg:hidden flex items-center gap-2">
                <button
                  onClick={handleToggle}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${isDark
                    ? "bg-slate-800 text-yellow-400"
                    : "bg-gray-100 text-gray-700"
                    }`}
                >
                  {isDark ? <Sun size={20} /> : <Moon size={20} />}
                </button>
                <button
                  onClick={handleToggleLang}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${isDark
                    ? "bg-slate-800 text-white"
                    : "bg-gray-100 text-gray-700"
                    }`}
                >
                  <Globe size={20} />
                </button>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className={`p-2.5 rounded-xl transition-all duration-300 ${isDark ? "bg-slate-800 hover:bg-slate-700" : "bg-gray-100 hover:bg-gray-200"
                    }`}
                >
                  {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
              <div className={`lg:hidden px-6 pb-6 pt-4 border-t ${isDark ? "border-slate-700/50" : "border-gray-200/50"} animate-in fade-in slide-in-from-top-2 duration-300`}>
                {user && user.name ? (
                  <>
                    {/* Mobile User Info */}
                    <div className={`flex items-center gap-4 p-4 rounded-xl mb-4 ${isDark ? "bg-slate-800/50" : "bg-gray-50"
                      }`}>
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow-lg ${isDark ? "bg-gradient-to-br bg-sky-700" : "bg-gradient-to-br from-sky-400 to-cyan-400"
                        } text-white`}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-medium opacity-70">{t("HiThere")}</p>
                        <p className="text-base font-bold">{user.name.split(" ")[0]}</p>
                      </div>
                    </div>

                    {/* Mobile Navigation Links */}
                    <div className="space-y-2">
                      {user && (
                        <>
                          <Link
                            to={`/build-resume/myresumes?lang=${currentLang}`}
                            className={`w-full px-4 py-3 text-center rounded-xl font-medium transition-all duration-300 block ${isDark
                              ? "bg-slate-800 hover:bg-slate-700 text-gray-200"
                              : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                              }`}
                            onClick={() => setMenuOpen(false)}
                          >
                            {t("MyResume")}
                          </Link>
                          <Link
                            to={`/build-resume/select-resume?lang=${currentLang}`}
                            className="w-full px-4 py-3 rounded-xl text-center font-medium bg-gradient-to-r bg-sky-700 text-white shadow-lg transition-all duration-300 block"
                            onClick={() => setMenuOpen(false)}
                          >
                            {t("BuildResume")}
                          </Link>
                        </>
                      )}
                      <Link
                        to={`/courses?lang=${currentLang}`}
                        className={`w-full px-4 py-3 text-center rounded-xl font-medium transition-all duration-300 block ${isDark
                          ? "bg-slate-800 hover:bg-slate-700 text-gray-200"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                          }`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {t("courses")}
                      </Link>
                      <Link
                        to={`/login?lang=${currentLang}`}
                        onClick={() => {
                          handleLogout()
                          setMenuOpen(false)
                        }}
                        className="w-full px-4 py-3 rounded-xl text-center font-medium text-red-500 bg-red-500/10 hover:bg-red-500/20 transition-all duration-300 flex items-center justify-center gap-2"
                      >
                        <LogOut className={`${currentLang === 'ar' ? "scale-x-[-1]" : ""}`} size={18} />
                        {t("signOut")}
                      </Link>
                    </div>
                  </>
                ) : (
                  <><Link
                    to={`/login?lang=${currentLang}`}
                    className="w-full px-4 py-3 rounded-full text-center mb-5 font-medium bg-gradient-to-r bg-sky-700 text-white shadow-lg transition-all duration-300 block"
                    onClick={() => setMenuOpen(false)}
                  >
                    {t("signIn")}
                  </Link>
                    <Link
                      to={`/register?lang=${currentLang}`}
                      className="w-full px-4 py-3 rounded-full text-center font-medium bg-white text-black shadow-lg transition-all duration-300 block"
                      onClick={() => setMenuOpen(false)}
                    >
                      {t("signUp")}
                    </Link>

                  </>

                )}
              </div>
            )}
          </div>
        </div>
      </nav>


    </div>
  )
}

export default Navbar