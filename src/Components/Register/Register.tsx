import { ChangeEvent, useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { ICandidateRegister, IMessageDetail, IRole } from "../../Interfaces/interface"
import { axiosInst } from "../../axios/axios"
import { toast } from "react-toastify"
import Input from "../../Containers/Input"
import { ScaleLoader } from "react-spinners"
import { MessageType } from "../../Interfaces/Enums"
import Select from "../../Containers/Select"
import { t } from "i18next"
import { useSelector } from "react-redux"
import { RootState } from "../../Redux/store"
import { getErrorMessage, logError } from "../../Utils/errors"

const Register = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [loadingRoles, setLoadingRoles] = useState(true)
  const [roles, setRoles] = useState<IRole[]>([])
  const [passwordMatch, setPasswordMatch] = useState<boolean>(true);
  const lang = useSelector((state: RootState) => state.lang.lang)
  const [regForm, setRegForm] = useState({
    Name: "",
    Email: "",
    Mobile: "",
    role_id: 0,
    Password: "",
    Confirm_Password: ""
  })
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<ICandidateRegister>()


  const getRoles = async () => {
    try {
      const res = await axiosInst.get('/api/Common/GetAllRoles')
      const filteredRoles = res.data.data.filter((filteredRole: IRole) => filteredRole.is_active === true)
      setRoles(filteredRoles)
    } catch (error) {
      logError('Register.getRoles', error)
      setRoles([])
      toast.error(getErrorMessage(error, t("Failed to load account types")))
    } finally {
      setLoadingRoles(false)
    }
  }
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedForm = { ...regForm, [name]: value };

    setRegForm(updatedForm);

    // Password match check
    if (name === 'Password' || name === 'Confirm_Password') {
      setPasswordMatch(updatedForm.Password === updatedForm.Confirm_Password);
    }
  };
  const formData = new FormData();
  formData.append('Name', regForm.Name);
  formData.append('Email', regForm.Email);
  formData.append('role_id', regForm.role_id.toString());
  formData.append('Mobile', regForm.Mobile);
  formData.append('Password', regForm.Password);
  formData.append('Confirm_Password', regForm.Confirm_Password);

  const submit = async () => {
    setLoading(true);

    try {
      const response = await axiosInst.post('/api/Auth/register', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Accept-Language': lang 
        }
      });
      if (response.data.message.messageType === MessageType.Success) {
        localStorage.setItem('email', regForm.Email);
        navigate('/verify');
      } else {
        const allMessages = response.data.message.messages
          .filter((msg: IMessageDetail | null) => msg !== null)  // ✅ Remove nulls
          .map((msg: IMessageDetail) => msg.message)
          .join('\n');
         console.log(response);
         
        if (allMessages) {
          response.data.message.messages.forEach((element : any) => {
           toast.error(element.message); 
          });
        }
          
          
      }
    } catch (error) {
      logError('Register.submit', error);
      toast.error(getErrorMessage(error, t("Sign up failed. Please try again.")));
    } finally {
      setLoading(false);
    }
  };


  const signInWithLinked = () => {
    try {
      const host = "https://mattlob.com"
      const clientId = '864irqylqi4oka';
      const redirectUri = host;
      const scope = 'email profile openid';
      const responseType = 'code';
      const linkedInUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=${responseType}&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(scope)}&state=linkedin`;
      window.location.href = linkedInUrl
    } catch (error) {
      logError('Register.signInWithLinked', error);
      toast.error(getErrorMessage(error, t("Could not start LinkedIn sign in")));
    }
  }
  const signInWithGoogle = () => {
    const host = "https://mattlob.com"
    const clientId = '967275738944-dmo8h43tpupar5aq6kjht57vmn6l951i.apps.googleusercontent.com';
    const redirectUri = host;
    const scope = 'email profile openid';
    const responseType = 'code';
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=${responseType}&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent&state=google`;
    window.location.href = googleAuthUrl;
  };
  useEffect(() => {
    getRoles()
  }, [])


  return (
    <div>
      <div className="grid lg:grid-cols-12 overflow-hidden">

        <div className="lg:col-span-6  col-span-12">
          <div className=" lg:min-h-screen flex lg:items-center py-5 px-5">
            <div className="w-full lg:px-0 ">
              <div className="bg-white mt-10 lg:mt-0 lg:p-8 p-4 shadow-md rounded-md">
                <div className="flex justify-center items-center block lg:hidden">
                  <img src="../../logoBlue.png" alt="" width={40} />
                  <img src="../../logoNameBlack.png" alt="" width={60} />
                </div>
                <h2 className="text-2xl font-bold mb-6">{t("signUp")}</h2>
                <form onSubmit={handleSubmit(submit)} method="post">
                  <div className="mb-2">
                    <Select
                      label={t("Sign up as")}
                      labelClassname="font-bold mb-1 text-sm "
                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.role_id
                          ? "border-red-500 focus:border-sky-500 shadow-md"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}

                      {...register("role_id", {
                        required: `${t("Required")}`,
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("role_id", Number(e.target.value));
                        },
                      })}
                      errorMessage={
                        errors.role_id && errors.role_id?.message
                      }
                      oneValue={
                        <>
                          {roles.map((role: IRole, index: number) => {
                            return loadingRoles ? <option>Loading ....</option> :
                              <option value={role.id} key={index}>{lang === "en" ? role.roleEnName : role.roleArName}</option>
                          })}
                        </>
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <Input
                      label={t("Name")}
                      labelClass="font-bold mb-1 text-sm "
                      type="text"

                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.Name
                          ? "border-red-500 focus:border-sky-500 shadow-md"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}

                      {...register("Name", {
                        required: `${t("Required")}`,
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("Name", e.target.value);
                        },
                      })}
                      errorMessage={
                        errors.Name && errors.Name?.message
                      }
                    />
                  </div>

                  <div className="mb-2">
                    <Input
                      label={t("Email")}
                      labelClass="font-bold mb-1 text-sm "
                      type="email"

                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.Email
                          ? "border-red-500 focus:border-sky-500 shadow-md"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}
                      {...register("Email", {
                        required: `${t("Required")}`,
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("Email", e.target.value);
                        },
                      })}
                      errorMessage={
                        errors.Email && errors.Email?.message
                      }
                    />
                  </div>
                  <div className="mb-2">
                    <Input
                      label={t("Phone")}
                      labelClass="font-bold mb-1 text-sm "
                      type="text"

                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.Mobile
                          ? "border-red-500 focus:border-sky-500 shadow-md"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}
                      {...register("Mobile", {
                        required: `${t("Required")}`,
                        minLength: {
                          value: 11,
                          message: t("Mobile number must be 11 numbers")
                        },

                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("Mobile", e.target.value);
                        },
                      })}
                      errorMessage={
                        errors.Mobile && errors.Mobile?.message
                      }
                    />
                  </div>

                  <div className="mb-2">
                    <Input
                      label={t("Password")}
                      labelClass="font-bold mb-1 text-sm "
                      type="password"
                      {...register("Password", {
                        required: `${t("Required")}`,
                        minLength: {
                          value: 8,
                          message:
                            t("Password must be at least 8 characters long"),
                        },
                        pattern: {
                          value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
                          message: t("Password must be at least 8 characters and include uppercase, lowercase, number, and symbol"),
                        },

                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("Password", e.target.value);
                        },
                      })}
                      className={`bg-white border py-2 w-full px-3 text-black focus:outline-none focus:ring-1 ${errors.Password
                        ? "border-red-500 focus:border-sky-500 shadow-md"
                        : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 rounded shadow-inner border border-gray-300 py-1`}
                      errorMessage={errors.Password?.message}
                    />

                  </div>
                  <div className="mb-2">
                    <Input
                      label={t("Confirm password")}
                      labelClass="font-bold mb-1 text-sm "
                      type="password"

                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.Confirm_Password
                          ? "border-red-500 focus:border-sky-500 shadow-md"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}
                      {...register("Confirm_Password", {
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange(e);
                          setValue("Confirm_Password", e.target.value);
                        },
                      })}
                      errorMessage={
                        errors.Confirm_Password && errors.Confirm_Password?.message
                      }
                    />
                    {!passwordMatch && (
                      <p className="text-red-500 text-xs mt-1">{t("Passwords do not match")}</p>
                    )}
                  </div>

                  <button
                    className="w-full bg-sky-600 text-white py-3 mt-3 rounded hover:bg-sky-700 transition duration-200 cursor-pointer"
                    type="submit"
                  >
                    {loading ? <div><ScaleLoader width={3} height={20} color="white" /></div> : t("signUp")}
                  </button>
                </form>

                <div className="text-center mt-3">
                  <span className="text-gray-700 text-sm">{t("have an account?")}  </span>
                  <a href="/login" className="text-sky-500 font-medium hover:underline">
                    {t("signIn")}
                  </a>
                  <div className="text-xs mt-5">
                    <div className="flex items-center justify-center gap-4 my-6">
                      <div className="flex-grow border-b border-gray-300"></div>
                      <p className="px-2 text-sm text-gray-600 bg-white">{t("Or sign up with")}</p>
                      <div className="flex-grow border-b border-gray-300"></div>
                    </div>
                    <div className="flex gap-7 justify-center mt-2">
                      <span className="fab fa-linkedin fa-3x text-sky-700 transform hover:scale-110 duration-700 cursor-pointer" onClick={signInWithLinked}></span>
                      <svg
                        className="transform hover:scale-110 duration-700 cursor-pointer"
                        onClick={signInWithGoogle}
                        width="35"
                        height="35"
                        viewBox="0 0 48 48"
                      >
                        <path
                          fill="#4285F4"
                          d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
                        />
                        <path
                          fill="#EA4335"
                          d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"
                        />
                      </svg>


                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-6 col-span-12 lg:block hidden lg:min-h-screen h-full bg-sky-700">

          <div className="flex justify-center w-full items-center mt-5">
            <img src="../../logoNameWhite.png" alt="" width={60} />
            <img src="../../logoWhite.png" alt="" width={60} />
          </div>
          <div className="flex items-center justify-between items-center p-8 mt-20">
            {/* Logo Section */}


            {/* Main Content */}
            <div className="text-white space-y-6 lg:space-y-6 ">
              <h1 className="text-3xl lg:text-5xl font-bold leading-tight">
                {t("Find Your Dream Job Today")}
              </h1>
              <p className="text-lg lg:text-xl text-sky-100 leading-relaxed">
                {t("Connect with top employers and discover opportunities that match your skills and aspirations")}
              </p>

              {/* Features */}
              <div className="space-y-4 mt-8">
                <div className="flex items-start gap-3">
                  <div className="bg-white/20 rounded-full p-2 mt-1">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t("Thousands of Jobs")}</h3>
                    <p className="text-sky-100 text-sm">{t("Browse opportunities from leading companies")}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-white/20 rounded-full p-2 mt-1">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t("Easy Application")}</h3>
                    <p className="text-sky-100 text-sm">{t("Apply with one click using your profile")}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-white/20 rounded-full p-2 mt-1">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{t("Career Growth")}</h3>
                    <p className="text-sky-100 text-sm">{t("Build your career with professional guidance")}</p>
                  </div>
                </div>
              </div>
            </div>


          </div>
          <div className=" text-xs  mt-40 text-end px-3">
            <div className="text-white">
              All rights reserved to Mattlob 2025
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Register
