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

import SocialAuthPanel from '../../containers/SocialAuthPanel';
import AuthHeroPanel from '../../containers/AuthHeroPanel';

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
    await axiosInst.get('/api/Common/GetAllRoles').then((res) => {
      const filteredRoles = res.data.data.filter((filteredRole: IRole) => filteredRole.is_active === true)
      setRoles(filteredRoles)
    }).finally(() => setLoadingRoles(false))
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
    } catch (error: any) {
      console.log(error);

      const message = error.response?.data?.message || t("Sign up failed. Please try again.");
      console.log(error.response?.data);

      toast.error(message);
    } finally {
      setLoading(false);
    }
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
                <SocialAuthPanel
                  promptText="have an account?"
                  linkHref="/login"
                  linkLabel="signIn"
                  dividerText="Or sign up with"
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

export default Register
