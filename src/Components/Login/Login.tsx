import { ChangeEvent, FormEvent, useEffect, useState } from "react";

import { useForm } from "react-hook-form";

import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { ScaleLoader } from "react-spinners";

import { jwtDecode } from "jwt-decode";

import { useDispatch } from "react-redux";
import { AppDispatch } from "../../Redux/store";
import { EMAIL_CLAIM, ICandidateLogin, IUser, NAME_CLAIM } from "../../Interfaces/interface";
import { axiosInst } from "../../axios/axios";
import { setTokenValue } from "../../Redux/Slices/tokenSlice";
import { setFoundUser } from "../../Redux/Slices/userSlice";
import Input from "../../Containers/Input";
import { getCookie, setCookie } from "../../Utils/cookies";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n";


import SocialAuthPanel from '../../containers/SocialAuthPanel';
import AuthHeroPanel from '../../containers/AuthHeroPanel';

const Login = () => {
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: ""
  })
  const {
    register,
    setValue,
    formState: { errors },
  } = useForm<ICandidateLogin>()

  const handleChange = (field: keyof ICandidateLogin, value: string) => {

    setLoginForm({
      ...loginForm,
      [field]: value
    })


  }
  const submit = async (e?: FormEvent<HTMLFormElement>) => {
    e?.preventDefault();
    setLoading(true);

    try {
      const response = await axiosInst.post('api/Auth/login', loginForm);
      const token = response.data?.data?.token;

      if (token) {
        setCookie('token', token, 1);
        dispatch(setTokenValue(token));
        const decoded: any = jwtDecode(token);
        const user: IUser = {
          email: decoded[EMAIL_CLAIM],
          name: decoded[NAME_CLAIM],
          user_id: decoded.user_id,
        };
        dispatch(setFoundUser(user));
        toast.success(t("Logged in successfully"));
        navigate(`/home?lang=${i18n.language}`);
      } else {
        toast.error(t("Invalid email or password"));
      }
    } catch (error: any) {
      const message = error.response?.data?.message || "Login failed. Please try again.";
      toast.error(message);
      console.error("Login error:", message);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    const token = getCookie("token");
    if (token) {
      navigate(`/home?lang=${i18n.language}`, { replace: true }); // ممنوع يرجع للوراء
    }
  }, []);
  return (
    <div>
      <div className="grid lg:grid-cols-12 overflow-hidden">
        <div className="lg:col-span-6  col-span-12">
          <div className=" lg:min-h-screen flex lg:items-center py-5 px-5">
            <div className="w-full lg:px-0 ">
              <div className="bg-white mt-10 lg:mt-0 lg:p-8 p-4 shadow-md rounded-md">
                <div className="flex justify-center  items-center gap-3 block lg:hidden">
                  <img src="../../logoBlue.png" alt="" width={40} />
                  <img src="../../logoNameBlack.png" alt="" width={60} />
                </div>
                <h2 className="text-2xl font-bold mb-6">{t("signIn")}</h2>
                <form onSubmit={submit} method="post">
                  <div className="mb-2">
                    <Input
                      label={t("Email")}
                      labelClass="font-bold mb-1 text-sm"
                      type="email"
                      className={` w-full px-3 py-2 text-black focus:outline-none focus:ring-1 
                        ${errors.email
                          ? "focus:ring-red-500 focus:shadow-[0_0_15px_5px_rgba(255,0,0,0.1)]"
                          : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 border py-1 shadow-inner border border-gray-300 rounded`}
                      {...register("email", {
                        required: "Email is required",
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange("email", e.target.value);
                          setValue("email", e.target.value);
                        },
                      })}
                      errorMessage={
                        errors.email && errors.email?.message
                      }
                    />
                  </div>

                  <div className="mb-2">
                    <Input
                      label={t("Password")}
                      labelClass="font-bold mb-1 text-sm "
                      type="password"
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 8,
                          message:
                            "Password must be at least 8 characters long",
                        },
                        pattern: {
                          value: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/, // At least one letter and one number
                          message:
                            "Password must contain both letters and numbers",
                        },
                        onChange: (e: ChangeEvent<HTMLInputElement>) => {
                          handleChange("password", e.target.value);
                          setValue("password", e.target.value);
                        },
                      })}
                      className={`bg-white border py-2 w-full px-3 text-black focus:outline-none focus:ring-1 ${errors.password
                        ? "focus:ring-red-500 focus:shadow-[0_0_15px_5px_rgba(255,0,0,0.1)]"
                        : "focus:ring-sky-500 focus:shadow-[0_0_15px_5px_rgba(3,105,161,0.2)]"
                        } focus:ring-opacity-50 rounded shadow-inner border border-gray-300 py-1`}
                      errorMessage={errors.password?.message}
                    />

                  </div>

                  <div className="mb-3">
                    <a href="/forgotPassword" className="text-sky-800 hover:text-sky-600 text-sm">
                      {t("Forgot password?")}
                    </a>
                  </div>

                  <button
                    className="w-full bg-sky-600 text-white py-3 rounded hover:bg-sky-700 transition duration-200 cursor-pointer"
                    type="submit"
                  >
                    {loading ? <div><ScaleLoader width={3} height={20} color="white" /></div> : t("signIn")}
                  </button>
                </form>
                <SocialAuthPanel
                  promptText="Dont have an account?"
                  linkHref="/register"
                  linkLabel="signUp"
                  dividerText="Or login with"
                />
              </div>
            </div>
          </div>
        </div>
        <AuthHeroPanel />

      </div>
    </div>
  )
}

export default Login
