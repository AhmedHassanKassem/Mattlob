import { Routes, Route, useNavigate, Navigate, useLocation } from 'react-router';
// import Register from './Components/Register/Register.tsx';
import Choose from './Components/Build/ChooseTemplate/Choose.tsx';
import SelectResume from './Components/Build/SelectResume/Select.tsx';
import Fill from './Components/Build/FillForm/Fill.tsx';
import History from './Components/Build/WorkHistory/History.tsx';
import Skills from './Components/Build/Skills/Skills.tsx';
import Education from './Components/Build/Education/Education.tsx';
import Start from './Components/Start/Start.tsx';
import '@fontsource/ubuntu-mono/700.css'; // Bold weight
import { Slide, toast, ToastContainer } from 'react-toastify';
import { useEffect, useState } from 'react';
import { AppDispatch, RootState } from './Redux/store.ts';
import { useDispatch, useSelector } from 'react-redux';
import { setTokenValue } from './Redux/Slices/tokenSlice.ts';
// import { getCvDataAction } from './Redux/GetCvData/getCvAction.ts';
import { jwtDecode } from 'jwt-decode'; // ✅ Default import

import { axiosInst } from './axios/axios.ts';
// import Home from './Components/Home/Home.tsx';
import Navbar from './Components/Navbar/Nav.tsx';
import Forget from './Components/ForgetPassword/Forget.tsx';
import SuccessMessage from './Containers/SuccessMessage.tsx';
import ResetPassword from './Components/ResetPassword/Reset.tsx';
import VerifyEmail from './Components/VerifyEmail/Verify.tsx';
import Register from './Components/Register/Register.tsx';
import { getCvDataAction } from './Redux/GetCvData/getCvAction.ts';
import { EMAIL_CLAIM, ICVData, IUser, NAME_CLAIM } from './Interfaces/interface.ts';
import { setFoundUser } from './Redux/Slices/userSlice.ts';
import { setResumeColor } from './Redux/Slices/resumeColorSlice.ts';
import MyCvs from './Components/Build/MyCvs/MyCvs.tsx';
import { setFoundCv } from './Redux/Slices/foundCv.ts';
import Main from './Components/Dashboard/Main.tsx';
import Job from './Components/Recruiter/Job.tsx';
import EngagedRoles from './Components/Recruiter/EngagedRoles.tsx';
import SearchRoles from './Components/Recruiter/Search.tsx';
import RoleDetails from './Components/Recruiter/RoleDetails.tsx';
import PostJob from './Components/Recruiter/ManageJobs.tsx';
import i18n from './i18n.ts';
import { setLangSlice } from './Redux/Slices/langSlice.ts';
import { setIsDarkState } from './Redux/Slices/isDarkSlice.ts';
import Login from './Components/Login/Login.tsx';
import { setCookie } from './Utils/cookies.ts';
import { consumeOAuthState, getValidToken } from './Utils/auth.ts';
import Candidate from './Components/Recruiter/Candidate/Candidate.tsx';
import AllCandidates from './Components/Recruiter/Candidate/AllCandidates.tsx';
import Plans from './Components/Plans/Plans.tsx';
import TemplatePDF from './Components/Build/ChooseTemplate/TemplatePDF.tsx';
import PublicRoute from './Containers/PublicRoute.tsx';
import Contact from './Components/ContactUs/Contacts.tsx';
import Terms from './Components/Terms&Conds/Terms.tsx';
import Privacy from './Components/PrivacyPolicy/Privacy.tsx';
import LoadingAuth from './Containers/LoadingAuth.tsx';
import { useTranslation } from 'react-i18next';
import Training from './Components/Training/Training.tsx';
import AddTraining from './Components/Training/AddTraining.tsx';
import ShowTraining from './Components/Training/ShowTraining.tsx';
import MattlobSpinner from './Containers/MattlobSpinners.tsx';
import AddCategory from './Components/Training/AddCategory.tsx';


import StepGuard from './Containers/ProtectedStep.tsx';
import Home from './Components/Home/Home.tsx';
import CompanyProfile from './Components/Profile/CompanyProfile.tsx';
import CompanyProfileForm from './Components/Profile/CompleteCompanyProfile.tsx';
import UserProfileForm from './Components/Profile/CompleteUserProfile.tsx';
import UserProfile from './Components/Profile/UserProfile.tsx';
import { getUserProfileAction } from './Redux/GetUserProfile/getUserProfileAction.ts';

// ... existing imports ...

const App = () => {
  const dispatch: AppDispatch = useDispatch()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const userResumes = useSelector((state: RootState) => state.cvData.cvData)
  const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang); // Get resumeLang
  const location = useLocation();
  const path = location.pathname;
  const isHomePage = path === '/home' || path === '/' || path === '/index.html';
  const showNavbar = !path.includes('/dashboard') && !path.includes('/login') && !path.includes('/build-resume') && !path.includes('/register');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const urlParams = new URLSearchParams(window.location.search);
  const [ready, setReady] = useState(false);

  // let lang = url.searchParams.get("lang") || localStorage.getItem("lang") || "ar"; // Moved inside effect

  useEffect(() => {
    const token = getValidToken();
    if (token) {
      dispatch(setTokenValue(token));
      const decoded: any = jwtDecode(token);
      const user: IUser = {
        email: decoded[EMAIL_CLAIM],
        name: decoded[NAME_CLAIM],
        user_id: decoded.user_id,
        role_id: decoded.role_id,
      };
      dispatch(setFoundUser(user));
      dispatch(getCvDataAction(token));
    }
  }, [dispatch]);

  useEffect(() => {
    const color = localStorage.getItem('color');
    if (color) {
      dispatch(setResumeColor(color))
    }
  }, [dispatch]);



  const safeParse = <T,>(str: string | null): T | null => {
    if (!str) return null;
    try {
      return JSON.parse(str) as T;
    } catch (err) {
      console.warn("safeParse: invalid JSON:", err);
      return null;
    }
  };


  useEffect(() => {
    const token = getValidToken();
    const resumeLocalRaw = localStorage.getItem("resumeData");
    const resumeLocal = safeParse<ICVData>(resumeLocalRaw);

    if (resumeLocal) {
      dispatch(setFoundCv(resumeLocal));
      return;
    }

    const tempId = Number(localStorage.getItem("tempId"));
    if (!tempId) return;

    const foundCv = userResumes.find((resume: ICVData) => resume.temp_id === tempId);
    if (!foundCv) return;

    // نفك الحقول اللي جوا DB بعناية (قد تكون نصوص JSON أو فارغة)
    const parsedHeading = safeParse<any>(foundCv.heading as any) || {};
    const parsedWork = safeParse<any>(foundCv.work_History as any) || [];
    const parsedEdu = safeParse<any>(foundCv.education as any) || [];
    const parsedSkills = safeParse<any>(foundCv.skills as any) || [];
    const resume: ICVData = {
      temp_id: foundCv.temp_id,
      color: foundCv.color,
      heading: parsedHeading,
      work_History: parsedWork,
      education: parsedEdu,
      languages: JSON.parse(foundCv.languages) || [],
      skills: parsedSkills,
      personal_Links: foundCv.personal_Links || [],
      is_paid: foundCv.is_paid,
      image: foundCv.image || null,
      attach: foundCv.attach || null,
    };

    // خزّن الكائن كله (مش نصوص فردية) في localStorage
    try {
      localStorage.setItem("resumeData", JSON.stringify(resume));
      dispatch(setFoundCv(resume));
      
    } catch (err) {
      console.error("Failed to save resumeData to localStorage:", err);
    }
    dispatch(getUserProfileAction(token!))
  }, [userResumes, dispatch]);


  const getAuthLinkedinData = async (code: string) => {
    try {
      const res = await axiosInst.get(`api/Auth/signin-linkedin?code=${code}`);
      const $tok = res.data.sysToken;

      if ($tok) {
        dispatch(setTokenValue($tok));
        const decoded: any = jwtDecode($tok);

        toast.success(t("Logged in successfully"));
        setCookie("token", $tok, 1);

        const user: IUser = {
          email: decoded[EMAIL_CLAIM],
          name: decoded[NAME_CLAIM],
          user_id: decoded.user_id,
        };

        dispatch(setFoundUser(user));

        navigate("/");
      } else {
        toast.error("Invalid LinkedIn credentials");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "LinkedIn login failed");
      console.error(error);
    }
  };


  const getAuthGoogleData = async (code: string) => {
    try {
      const res = await axiosInst.post(`api/Auth/google`, code, {
        headers: { "Content-Type": "application/json" },
      });

      const $tok = res.data.token;

      if ($tok) {
        dispatch(setTokenValue($tok));

        const decoded: any = jwtDecode($tok);

        toast.success(t("Logged in successfully"));
        setCookie("token", $tok, 1);
     
       
        const user: IUser = {
          email: decoded[EMAIL_CLAIM],
          name: decoded[NAME_CLAIM],
          user_id: decoded.user_id,
          role_id: decoded.role_id,
        };

        dispatch(setFoundUser(user));

        navigate("/"); // 👈 هنا فقط
      } else {
        toast.error("Invalid Google credentials");
      }
    } catch {
      toast.error("Google login failed");
    }
  };

  useEffect(() => {
    const code = urlParams.get("code");
    if (!code) return;

    const provider = consumeOAuthState(urlParams.get("state"));
    if (!provider) {
      toast.error(t("Invalid or expired sign in request"));
      navigate("/login", { replace: true });
      return;
    }

    if (provider === "google") {
      navigate("/auth-loading");
      getAuthGoogleData(code);
    }
    else if (provider === "linkedin") {
      navigate("/auth-loading");
      getAuthLinkedinData(code);
    }
  }, []);


  useEffect(() => {
    const isDark = localStorage.getItem("DarkMode")
    if (isDark === "on") {
      dispatch(setIsDarkState(true))
    } else {
      dispatch(setIsDarkState(false))
    }
  }, []);




  useEffect(() => {
    const url = new URL(window.location.href);
    let globalLang =
      url.searchParams.get("lang") ||
      localStorage.getItem("lang") ||
      "ar";

    let effectiveLang = globalLang;

    // Define build routes where resumeLang should take precedence
    const isBuildRoute =
      path.includes('/build-resume/choose-temp') ||
      path.includes('/build-resume/select-resume') ||
      path.includes('/build-resume/fill-data') ||
      path.includes('/build-resume/add-educ') ||
      path.includes('/build-resume/work-history') ||
      path.includes('/build-resume/add-skills') ||
      path.includes('/build-resume/add-links') ||
      path.includes('/build-resume/pdf-download') ||
      path.includes('/build-resume/temps');

    // Override with resumeLang only for build routes
    if (isBuildRoute) {
      const storedResumeLang = localStorage.getItem('resumeLang');
      if (resumeLang) {
        effectiveLang = resumeLang;
      } else if (storedResumeLang) {
        effectiveLang = storedResumeLang;
      }
    }

    // Persist global lang ONLY if not in builder route (preserving user logic)
    if (!path.includes('/build-resume')) {
      if (url.searchParams.get("lang") !== globalLang) {
        url.searchParams.set("lang", globalLang);
        window.history.replaceState({}, "", url.toString());
      }
      localStorage.setItem("lang", globalLang);
      dispatch(setLangSlice(globalLang));
    }

    // Only lock UI if language actually changes or not initialized
    const syncI18n = async () => {
      if (i18n.language !== effectiveLang) {
        setReady(false);
        await i18n.changeLanguage(effectiveLang);
        setReady(true);
      } else if (!i18n.isInitialized) {
        setReady(false);
        const onInitialized = () => {
          setReady(true);
          i18n.off('initialized', onInitialized);
        };
        i18n.on('initialized', onInitialized);
      } else {
        setReady(true);
      }

      // Ensure classes/attributes are always correct
      document.documentElement.lang = effectiveLang;
      document.documentElement.dir = effectiveLang === "ar" ? "rtl" : "ltr";
      document.body.classList.remove("en", "ar", "fr");
      document.body.classList.add(effectiveLang);
    };

    syncI18n();

  }, [location, resumeLang, dispatch]);

  // Determine current language for UI elements (Navbar/Toast)
  const url = new URL(window.location.href);
  let globalLang = url.searchParams.get("lang") || localStorage.getItem("lang") || "ar";
  let currentLang = globalLang;

  if (path.includes('/build-resume') && resumeLang) {
    currentLang = resumeLang;
  }

  return (
    <div>
      {!ready && !path.includes('/courses') ?
        <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-50'>
          <MattlobSpinner variant="orbit" size="md" color="white" />
        </div>
        :
        <header className="App-header">
          {/* Fonts are now handled in index.html to avoid warnings */}
          <link
            rel="stylesheet"
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
            integrity="sha512-SnH5WK+bZxgPHs44uWIX+LLJAJ9/2PkPKZ5QiAj6Ta86w+fsb2TkcmfRyVX3pBnMFcV7oQPJkl9QevSCWr3W6A=="
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
          />
          {showNavbar ? <Navbar /> : null}
          <main className={`min-h-screen siteWidth ${showNavbar && !isHomePage ? 'pt-24' : ''}`} >
            <Routes>
              {/* <Route path="/home" element={<PublicRoute>
      <Choose />
    </PublicRoute>} /> */}
              <Route
                path="/"
                element={<Navigate to={`/home?lang=${currentLang}`} replace />}
              />
              <Route
                path="/home"
                element={<Home />}
              />

              {/* <Route path="/home" element={<Home />} /> */}
              <Route path="/auth-loading" element={<LoadingAuth />} />
              <Route path="/start" element={<Start />} />
              <Route path="/pricing" element={<Plans />} />
              <Route path="/login" element={<Login />} />
              <Route path="/cprofile/:id" element={<CompanyProfile />} />
              <Route path="/profile/:id" element={<UserProfile />} />
              <Route path="/complete-uprofile/:id" element={<UserProfileForm />} />
              <Route path="/complete-cprofile/:id" element={<CompanyProfileForm />} />
              <Route path="/state" element={<SuccessMessage />} />
              <Route path="/forgotPassword" element={<Forget />} />
              <Route path="/verify" element={<VerifyEmail />} />
              <Route path="/resetPassword" element={<ResetPassword />} />
              <Route path="/register" element={<Register />} />
              <Route path="/courses" element={<PublicRoute><Training /></PublicRoute>} />
              <Route path="/courses/:id" element={<PublicRoute><ShowTraining /></PublicRoute>} />
              <Route path="/manage-courses" element={<PublicRoute><AddTraining /></PublicRoute>} />

              <Route path="/privacy" element={<PublicRoute><Privacy /></PublicRoute>} />
              <Route path="/terms" element={<PublicRoute><Terms /></PublicRoute>} />
              <Route path="/contact-us" element={<PublicRoute><Contact /></PublicRoute>} />
              <Route path="/build-resume/choose-temp" element={<PublicRoute><Choose /></PublicRoute>} />
              <Route path="/build-resume/select-resume" element={<PublicRoute><SelectResume /></PublicRoute>} />
              <Route path="/build-resume/work-history" element={<PublicRoute>
                <StepGuard step={3}>
                  <History />
                </StepGuard>
              </PublicRoute>} />
              <Route path="/build-resume/myresumes" element={<PublicRoute><MyCvs /></PublicRoute>} />
              <Route path="/build-resume/add-educ" element={<PublicRoute>
                <StepGuard step={2}>
                  <Education />
                </StepGuard>
              </PublicRoute>} />
              <Route path="/build-resume/add-skills" element={<PublicRoute>
                <StepGuard step={4}>
                  <Skills />
                </StepGuard>
              </PublicRoute>} />


              <Route path="/build-resume/fill-data" element={<PublicRoute><StepGuard step={1}>
                <Fill />
              </StepGuard></PublicRoute>} />
              <Route path="/build-resume/temps" element={<PublicRoute><Choose /></PublicRoute>} />
              <Route path="/build-resume/pdf-download" element={<PublicRoute>
                <StepGuard step={5}>
                  <TemplatePDF />
                </StepGuard>
              </PublicRoute>} />
              {/* ///////////////////// Dashboard Routes ///////////////////////// */}
              <Route path="/dashboard" element={<Main isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />}>
                <Route index element={<Navigate to="searchRoles" replace />} />
                <Route path="jobs" element={<Job />} />
                <Route path="add-candidate" element={<PublicRoute><Candidate /></PublicRoute>} />
                <Route path="all-candidates" element={<PublicRoute><AllCandidates /></PublicRoute>} />
                <Route path="add-course" element={<PublicRoute><AddTraining /></PublicRoute>} />
                <Route path="add-course-category" element={<PublicRoute><AddCategory /></PublicRoute>} />
                <Route path="managejobs" element={<PublicRoute><PostJob /></PublicRoute>} />
                <Route path="engagedRoles" element={<PublicRoute><EngagedRoles /></PublicRoute>} />
                <Route path="searchRoles" element={<PublicRoute><SearchRoles /></PublicRoute>} />
                <Route path="roleDetails" element={<PublicRoute><RoleDetails /></PublicRoute>} />
              </Route>
            </Routes>


            <ToastContainer
              position={`${currentLang === 'ar' ? "top-right" : "top-left"}`}
              autoClose={4000}
              hideProgressBar={true}
              newestOnTop={false}
              closeOnClick
              rtl
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
              transition={Slide}
            />


          </main>
        </header>
      }
    </div>
  );
};

export default App;
