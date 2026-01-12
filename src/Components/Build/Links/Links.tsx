
// import { useNavigate } from "react-router-dom"
// import Button from "../../../Containers/Button"
// import Input from "../../../Containers/Input"
// import SideBar from "../../../Containers/SideBar"
// import { useEffect, useState } from "react"
// import Templates, {  sampleResume } from "../ChooseTemplate/Templates"
// import { ICVData, IResume } from "../../../Interfaces/interface"
// import { ChevronLeft, ChevronRight, Eye, LogOut, Trash2, X } from "lucide-react"
// import { axiosInst } from "../../../axios/axios"
// import { useDispatch, useSelector } from "react-redux"
// import { AppDispatch, RootState } from "../../../Redux/store"
// import { clearFoundUser } from "../../../Redux/Slices/userSlice"
// import { t } from "i18next"
// import { removeCookie } from "../../../Utils/cookies"
// const Links = () => {
//   const navigate = useNavigate()
//   const dispatch: AppDispatch = useDispatch()
//   const resumeColor = useSelector((state: RootState) => state.resumeColor.resumeColor)
//   const lang = useSelector((state: RootState) => state.resumeLang.resumeLang)
//   const [resumeData, setResumeData] = useState<IResume>(() => ({
//     ...sampleResume.resume!,
//   }));
// const isDark = useSelector((state : RootState)=> state.isDark.isDark)

//   const [showPreview, setShowPreview] = useState(false)
//   const token = useSelector((state: RootState) => state.token.token)
//   const [isPaid, setIsPaid] = useState(true);


//   const mapResumeToICVData = (): ICVData => {
//     const tempId = Number(localStorage.getItem('tempId'))
//     const color = (localStorage.getItem('color'))
//     return {
//       temp_id: tempId,
//       color: color!,
//       heading: JSON.stringify({
//         summary: resumeData.summary || '',
//         email: resumeData.email || '',
//         phone: resumeData.phone || '',
//         country: resumeData.country || '',
//         dob: resumeData.birth_date || '',
//         city: resumeData.city || '',
//         marital_status: resumeData.marital_status || '',
//         military_status: resumeData.military_status || '',
//         name: `${resumeData.full_name || ''}`.trim()
//       }),
//       work_History: JSON.stringify(resumeData.work_History || []),
//       education: JSON.stringify(resumeData.education || []),
//       courses: JSON.stringify(resumeData.courses || []),
//       skills: JSON.stringify(resumeData.skills || []),
//       languages: JSON.stringify(resumeData.languages || []),
//       personal_Links: JSON.stringify(resumeData.personal_Links || []),
//       is_paid: false
//     };
//   };
  


//   const checkForPurchase = async () => { 
//     if (mapResumeToICVData().is_paid === true) {
//       setIsPaid(!isPaid)
//     } else {
//       await axiosInst.post('api/CV_Users/AddUserDateToTemplate', mapResumeToICVData(), {
//         headers: {
//           'Content-Type': `application/json`,
//           'Authorization': `Bearer ${token}`
//         }
//       })
//       navigate('/build-resume/pdf-download')
//   }
//   }

//   const handleLogout = () => {
//     removeCookie('token')
//     dispatch(clearFoundUser());
//     navigate('/login')
//   }


//   return (
//    <><div  className={`min-h-screen relative w-full no-print transition-colors duration-500 ${isDark ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"}`}>
//       <div className="grid grid-cols-12 h-full">

//         {!isPaid && (
//           <div
//             className={`fixed inset-0 z-50 min-h-screen flex items-center justify-center ${isDark ? "bg-gray-800/80" : "bg-gray-900/75"}`}
//             onClick={() => setIsPaid(!isPaid)}
//           >
//             <div
//               className={`max-w-4xl p-6 font-poppins font-bold animate__animated animate__bounceInDown rounded-lg shadow-xl transition-all ${isDark
//                   ? "bg-gray-800 text-gray-100 border border-gray-700"
//                   : "bg-white text-black"}`}
//               onClick={(e) => e.stopPropagation()}
//             >
//               <p>You must purchase this resume</p>
//             </div>
//           </div>
//         )}

//         {/* Sidebar */}
//         <div className="col-span-2 no-print">
//           <SideBar />
//         </div>

//         {/* Form Section */}
//         <div className="lg:col-span-10 col-span-12 p-10 transition-all duration-300">
//           <div className="flex justify-between mt-10 lg:mt-0">
//             <div className="mb-6">
//               <h1
//                 className={`lg:text-4xl font-bold mb-1 w-52 lg:w-full ${isDark ? "text-white" : "text-sky-700"}`}
//               >
//                 {t("Add links to make your resume connectable")}
//               </h1>
//               <p
//                 className={`lg:text-sm text-xs w-45 lg:w-full ${isDark ? "text-gray-400" : "text-gray-600 text-sky-700"}`}
//               >
//                 {t("Add any relevant personal/professional links.")}
//               </p>
//             </div>

//             <div>
//               <Button
//                 onClick={handleLogout}
//                 buttonContent={<div
//                   className={`flex gap-1 text-sm p-2 shadow-md transition-all transform hover:shadow-lg duration-500 rounded-md ${isDark
//                       ? "bg-gray-700 text-sky-400"
//                       : "bg-white text-[#0069a8]"}`}
//                 >
//                   <LogOut size={18} />
//                   <p>{t("signOut")}</p>
//                 </div>} />
//             </div>
//           </div>

//           {/* Links Inputs */}
        
//         </div>

//         {showPreview && (
//           <div
//             onClick={() => setShowPreview(!showPreview)}
//             className={`fixed inset-0 z-50 flex justify-center animate__animated animate__fadeIn ${isDark ? "bg-gray-800/80" : "bg-gray-900/75"}`}
//           >
//             <div
//               className={`lg:scale-100 scale-60 mt-4 max-h-180 rounded-xl animate__animated animate__fadeInUp overflow-hidden transition-all ${isDark
//                   ? "bg-gray-900 border border-gray-700"
//                   : "bg-white shadow-lg"} w-180`}
//               onClick={(e) => e.stopPropagation()}
//             >
//               <div className="flex justify-end p-2">
//                 <X
//                   className={`text-xs hover:shadow-md cursor-pointer rounded ${isDark
//                       ? "bg-red-600 text-white hover:bg-red-500"
//                       : "bg-red-500 text-white"}`}
//                   size={20}
//                   onClick={() => setShowPreview(!showPreview)} />
//               </div>
//               <div className="py-5 max-h-150 overflow-y-auto hide-scrollbar rounded">
//                 <Templates
//                   selectedTempId={tempId}
//                   color={resumeColor}
//                   disableScale={true}
//                   resume={{ ...sampleResume, ...resumeData }} />
//               </div>
//             </div>
//           </div>
//         )}
       
//       </div>
//          <div
//         className={`fixed bottom-0 ${lang === 'ar' ? "left-0" : "right-0"} lg:w-[calc(100%-16.666%)] w-full p-2 shadow-md transition-colors duration-300 ${isDark ? "bg-gray-800 text-white" : "bg-white text-black"
//           }`}
//       >
//         <div className="lg:px-8">

//           <div className="flex justify-between  w-full">
//             <Button
//               className={`rounded-full p-4 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
//                 }`}
//               onClick={() => navigate(-1)}
//               btnTitle="Go Previous"
//               buttonContent={
//                 <div className={`text-sm flex items-center justify-center w-20`}>
//                   {lang === "ar" ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
//                   <p className="text-sm">{t("Previous")}</p>
//                 </div>
//               }
//             />

//             <Button
//               onClick={() => setShowPreview(true)}
//               btnTitle="Show Preview"
//               className={`rounded-full p-2 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md  ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
//                 }`}
//               buttonContent={<div className="flex items-center w-32 justify-center gap-1"><Eye /> <p className="text-sm">{t("Preview")}</p></div>}
//             />
//             <Button
//               onClick={checkForPurchase}
//               btnTitle="Go Next"
//               className={`rounded-full p-4 bg-sky-500 text-white transition-all duration-300 border shadow-sm hover:shadow-md ${isDark ? "text-white border-white shadow-white" : "border-sky-200 text-sky-600"
//                 }`}
//               buttonContent={
//                 <div className={`text-sm flex items-center justify-center w-20`}>
//                   <p className="text-sm">{t("Next")}</p>
//                   {lang === "ar" ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
//                 </div>
//               }
//             />

//           </div>
//         </div>

//       </div>
//     </div>
// </>
//   );
// }

// export default Links
