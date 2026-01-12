import React, { useEffect, useState } from 'react';
import { User, Briefcase, FileText, Upload, Car, Bike, Scale, Ruler, Loader2, CircleAlert, Languages, Lock } from 'lucide-react';

import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
// import { useParams } from 'react-router-dom';
import { IEditProfile, IImage, IProfile, IProfileEdu, IProfileExp, IProfileLang, ISkills } from '../../Interfaces/interface';
import { axiosInst } from '../../axios/axios';
import Input from '../../Containers/Input';
import Select from '../../Containers/Select';
import PhoneInput from 'react-phone-input-2';
import DatePicker from '../../Containers/DatePicker';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../Redux/store';
import SecurityInfo from './SecurityInfo';
import AddUserExp from './AddUserExp';
import AddUserEdu from './AddUserEdu';
import AddUserSkills from './AddUserSkills';
import { getUserProfileAction } from '../../Redux/GetUserProfile/getUserProfileAction';

import { useLocation } from 'react-router-dom';

const UserProfileForm: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') as 'personal' | 'professional' | 'documents' | 'security' | 'educations' | 'skills & langs' | 'languages';

  const lang = useSelector((state: RootState) => state.lang.lang);
  const profileData = useSelector((state: RootState) => state.profile.profile);
  const token = useSelector((state: RootState) => state.token.token);
  const [activeTab, setActiveTab] = useState<'personal' | 'professional' | 'documents' | 'security'
    | 'educations' | 'skills & langs' | 'languages'>('personal');

  useEffect(() => {
    if (initialTab && ['personal', 'professional', 'documents', 'security', 'educations', 'skills & langs'].includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [exReasons, setExReasons] = useState([])
  const [militaries, setMilitaries] = useState([])
  const [maritals, setMaritals] = useState([])
  const [userProfile, setUserProfile] = useState<IProfile>()
  // Lists for Dropdowns

  const dispatch: AppDispatch = useDispatch()
  const [imgId, setImgId] = useState(0);
  const [imgUrl, setImgUrl] = useState(0);
  const [cvId, setCvId] = useState(0);
  const [cvUrl, setCvUrl] = useState(0);
  const [promoId, setPromoId] = useState(0);
  const [promoUrl, setPromoUrl] = useState(0);


  const getMilitaries = async () => {
    try {
      const res = await axiosInst.get('/api/Common/MilitaryStatus')
      if (res.status === 200) {
        setMilitaries(res.data.data)
      }
    } catch (error) {
      console.error(error)
    }
  }
  const getMaritals = async () => {
    try {
      const res = await axiosInst.get('/api/Common/MaritalStatus')
      if (res.status === 200) {
        setMaritals(res.data.data)
      }
    } catch (error) {
      console.error(error)
    }
  }
  const getExReasons = async () => {
    try {
      const res = await axiosInst.get('/api/Common/ExemptionReasons')
      if (res.status === 200) {
        setExReasons(res.data.data)
      }
    } catch (error) {
      console.error(error)
    }
  }



  // Manual State
  const [profile, setProfile] = useState<Partial<IEditProfile>>({
    name: '',
    mobile: '',
    dob: '',
    city_id: 0,
    marital_status_id: 0,
    military_status_id: 0,
    exemption_reason_id: 0,
    car_licence: false,
    bike_licence: false,
    passeport_num: '',
    weight: 0,
    tall: 0,
    user_image: null,
    user_cv: null,
    user_promo: null
  });

  const [errors, setErrors] = useState<Partial<Record<keyof IEditProfile, string>>>({});

  useEffect(() => {
    if (profileData?.data) {
      const loadedProfile = profileData.data;
      setUserProfile(loadedProfile);
      setImgId(loadedProfile.user_image?.id || 0);
      setImgUrl(loadedProfile.user_image?.path || 0);
      setCvId(loadedProfile.user_cv?.id || 0);
      setCvUrl(loadedProfile.user_cv?.path || 0);
      setPromoId(loadedProfile.user_promo?.id || 0);
      setPromoUrl(loadedProfile.user_promo?.path || 0);

      setProfile(prev => ({
        ...prev,
        name: loadedProfile.name ?? '',
        mobile: loadedProfile.mobile ?? '',
        dob: loadedProfile.dob ?? '',
        city_id: loadedProfile.city_id ?? 0,
        marital_status_id: loadedProfile.marital_status?.id ?? 0,
        military_status_id: loadedProfile.military_status?.id ?? 0,
        exemption_reason_id: loadedProfile.exexemption_reason?.id ?? 0,
        car_licence: loadedProfile.car_licence ?? false,
        bike_licence: loadedProfile.bike_licence ?? false,
        passeport_num: loadedProfile.passeport_num ?? '',
        weight: loadedProfile.weight ?? 0,
        tall: loadedProfile.tall ?? 0,
        user_image: loadedProfile.user_image ?? null,
        user_cv: loadedProfile.user_cv ?? null,
        user_promo: loadedProfile.user_promo ?? null,
      }));
      setFetching(false);
    }
  }, [profileData]);
  useEffect(() => {
    getMaritals()
    getMilitaries()
    getExReasons()
  }, [])
  useEffect(() => {
    if (token) {
      dispatch(getUserProfileAction(token));
    }
  }, [dispatch, token]);

  // Generic Change Handler
  const handleChange = (field: keyof IEditProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    console.log(field, value);

    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };




  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'user_image' | 'user_cv' | 'user_promo') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Separate logic for Video
    if (field === 'user_promo') {
      // 1. Size Check (e.g., 50MB)
      if (file.size > 50 * 1024 * 1024) {
        toast.warning(t('Video size should be less than 50MB'));
        return;
      }

      // 2. Duration Check
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = function () {
        window.URL.revokeObjectURL(video.src);
        if (video.duration > 120) { // 2 minutes (120 seconds)
          toast.warning(t('Video duration must be less than 2 minutes'));
          return;
        }

        // Process Valid Video
        processFile(file, field);
      }
      video.src = URL.createObjectURL(file);

    } else {
      // Logic for Image/CV
      if (file.size > 5 * 1024 * 1024) {
        toast.warning(t('File size should be less than 5MB'));
        return;
      }
      processFile(file, field);
    }
  };

  const processFile = (file: File, field: 'user_image' | 'user_cv' | 'user_promo') => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const base64Data = base64.split(',')[1];
      const extension = file.name.split('.').pop() || '';

      const imageData: IImage = {
        title: file.name,
        description: `Uploaded ${file.name}`,
        base64Image: base64Data,
        fileExtension: extension ? `.${extension}` : ""
      };

      handleChange(field, imageData);
      toast.success(`${file.name} ${t('uploaded successfully')}`);

      if (field === 'user_image') setImgId(0);
      if (field === 'user_cv') setCvId(0);
      if (field === 'user_promo') setPromoId(0);
    };
    reader.readAsDataURL(file);
  }

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof IEditProfile, string>> = {};
    let isValid = true;

    if (!profile.name?.trim()) {
      newErrors.name = t('Name is required');
      isValid = false;
    }

    if (!profile.mobile?.trim()) {
      newErrors.mobile = t('Mobile is required');
      isValid = false;
    } else if (!/^[0-9]+$/.test(profile.mobile)) {
      newErrors.mobile = t('Only numbers allowed');
      isValid = false;
    }

    if (!profile.dob) {
      newErrors.dob = t('Date of birth is required');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error(t('Please fill all required fields correctly'));
      return;
    }

    setLoading(true);
    try {
      const updatedProfile = {
        name: profile.name ?? '',
        mobile: profile.mobile ?? '',
        dob: profile.dob
          ? new Date(profile.dob).toISOString()
          : null,
        city_id: profile.city_id,
        marital_status_id: profile.marital_status_id,
        military_status_id: profile.military_status_id,
        exemption_reason_id: profile.exemption_reason_id,
        car_licence: !!profile.car_licence,
        bike_licence: !!profile.bike_licence,
        passeport_num: profile.passeport_num ?? '',
        weight: profile.weight ?? 0,
        tall: profile.tall ?? 0,
        user_image: imgId > 0 ? null : profile.user_image,
        user_cv: cvId > 0 ? null : profile.user_cv,
        user_promo: promoId > 0 ? null : profile.user_promo
      };
      const response = await axiosInst.put(
        'api/Profile/Edit',
        updatedProfile,
        {
          params: { image_id: imgId, cv_id: cvId, promo_vedio_id: promoId }
        }
      );

      if (response.status === 200) {
        toast.success(t('Profile updated successfully'));
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        t('Update failed. Please try again.');
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };


  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-sky-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <User className="w-8 h-8" />
              {t('Edit Profile')}
            </h1>
            <p className="text-blue-100 mt-2">{t('Complete your profile information')}</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b bg-gray-50 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveTab('personal')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'personal'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <User className="w-5 h-5 inline mx-2" />
              {t('Personal Info')}
            </button>
            <button
              onClick={() => setActiveTab('professional')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'professional'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <Briefcase className="w-5 h-5 inline mx-2" />
              {t('Professional')}
            </button>
            <button
              onClick={() => setActiveTab('educations')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'educations'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <FileText className="w-5 h-5 inline mx-2" />
              {t('education')}
            </button>
            <button
              onClick={() => setActiveTab('skills & langs')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'skills & langs'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <Languages className="w-5 h-5 inline mx-2" />
              {t('skills & langs')}
            </button>


            <button
              onClick={() => setActiveTab('documents')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'documents'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <FileText className="w-5 h-5 inline mx-2" />
              {t('Documents')}
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`flex-1 min-w-[120px] px-6 py-4 font-medium text-xs transition-colors ${activeTab === 'security'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                : 'text-gray-600 hover:text-blue-600'
                }`}
            >
              <Lock className="w-5 h-5 inline mx-2" />
              {t('Security Information')}
            </button>
          </div>

          {activeTab === 'security' ? (
            <SecurityInfo />
          ) : (
            <form onSubmit={handleSubmit} className="p-8">
              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="mb-2">
                      <Input
                        label={t('Full Name')}
                        labelClass="block text-sm font-medium text-gray-700 mb-2"
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                        placeholderType={t('Enter your full name')}
                        value={profile.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        errorMessage={errors.name}
                        type="text"
                      />
                      <div className='flex text-xs gap-1 text-sky-500'>
                        <CircleAlert size={15} />
                        <p>{t('You should login again to show your change of your name')}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('Mobile Number')}</label>
                      <div className="mb-2" dir="ltr">

                        <PhoneInput
                          country={"eg"}
                          value={profile.mobile || ""}
                          onChange={(phone) => handleChange("mobile", phone)}
                          containerClass="w-full"
                          inputClass={`!w-full py-2  !h-auto !text-base border rounded-xl  transition ${errors.mobile ? '!border-red-500' : '!border-gray-300'}`}
                          buttonClass={`!border !rounded ${errors.mobile ? '!border-red-500' : '!border-gray-300'}`}
                          enableSearch
                        />
                        {errors.mobile && <p className="text-red-500 text-sm mt-1">{errors.mobile}</p>}
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="mb-2">
                        <DatePicker
                          label={t("Date of birth")}
                          language={lang as "en" || "ar"}
                          value={profile.dob}
                          name={"dob"}
                          onChange={(e) => handleChange("dob", e.target.value)}
                          className="py-1"
                        />
                        {errors.dob && <p className="mt-1 text-red-500 text-sm">{errors.dob}</p>}
                      </div>
                    </div>

                    <div className="mb-2">
                      <Input
                        label={t('Passport Number')}
                        labelClass="block text-sm font-medium text-gray-700 mb-2"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholderType={t('Passport Example')}
                        value={profile.passeport_num}
                        onChange={(e) => handleChange('passeport_num', e.target.value)}
                        type="text"
                      />
                    </div>

                    <div className='col-span-2 grid grid-cols-12 gap-3'>

                      <div className="col-span-4">
                        <Select
                          label={t('Marital status')}
                          labelClassname="block text-sm font-medium text-gray-700 mb-2"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                          value={profile.marital_status_id}
                          onChange={(e) => handleChange('marital_status_id', e.target.value)}
                          forSelect={t('Select status')}
                          oneValue={
                            maritals.map((marital: any, index: number) => (
                              <option key={index} value={marital.id}>{lang === 'ar' ? marital.ar_name : marital.en_name}</option>
                            ))
                          }
                        />
                      </div>

                      <div className="col-span-4">
                        <Select
                          label={t('Military status')}
                          labelClassname="block text-sm font-medium text-gray-700 mb-2"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                          value={profile.military_status_id}
                          onChange={(e) => handleChange('military_status_id', e.target.value)}
                          forSelect={t('Select status')}
                          oneValue={
                            militaries.map((military: any, index: number) => (
                              <option key={index} value={military.id}>{lang === 'ar' ? military.ar_name : military.en_name}</option>
                            ))
                          }
                        />
                      </div>

                      <div className="col-span-4">
                        <Select
                          label={`${t('Military Reason')} (${t('if exempted/postponed')})`}
                          labelClassname="block text-sm font-medium text-gray-700 mb-2"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"

                          value={profile.exemption_reason_id}
                          onChange={(e) => handleChange('exemption_reason_id', e.target.value)}
                          oneValue={
                            exReasons.map((reason: any, index: number) => (
                              <option key={index} value={reason.id}>{lang === 'ar' ? reason.ar_name : reason.en_name}</option>
                            ))
                          }
                        />
                      </div>
                    </div>

                    <div className="mb-2">
                      <Input
                        label={`${t('Weight')} (kg)`}
                        labelClass="block text-sm font-medium text-gray-700 mb-2"
                        htmlContent={<Scale className="w-4 h-4 inline mr-1 text-gray-400" />}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholderType={t('Weight Example')}
                        value={profile.weight}
                        onChange={(e) => handleChange('weight', Number(e.target.value))}
                        type="number"
                      />
                    </div>

                    <div className="mb-2">
                      <Input
                        label={`${t('Height')} (cm)`}
                        labelClass="block text-sm font-medium text-gray-700 mb-2"
                        htmlContent={<Ruler className="w-4 h-4 inline mr-1 text-gray-400" />}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholderType={t('Height Example')}
                        value={profile.tall}
                        onChange={(e) => handleChange('tall', Number(e.target.value))}
                        type="number"
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-700 mb-3">{t('Licenses')}</h3>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={profile.car_licence}
                          onChange={(e) => handleChange('car_licence', e.target.checked)}
                          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <Car className="w-5 h-5 text-gray-600 group-hover:text-blue-500 transition-colors" />
                        <span className="text-gray-700">{t('Car License')}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={profile.bike_licence}
                          onChange={(e) => handleChange('bike_licence', e.target.checked)}
                          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <Bike className="w-5 h-5 text-gray-600 group-hover:text-blue-500 transition-colors" />
                        <span className="text-gray-700">{t('Bike License')}</span>
                      </label>
                    </div>
                  </div>


                </div>
              )}

              {/* Professional Tab */}
              <div className='col-span-12'>
                {activeTab === 'professional' && (
                  <><AddUserExp token={token} experience={userProfile?.experience! as IProfileExp[]} /></>
                )}
              </div>
              <div className='col-span-12'>
                {activeTab === 'educations' && (
                  <AddUserEdu token={token!} education={userProfile?.education! as IProfileEdu[]} />
                )}
              </div>
              <div className='col-span-12'>
                {activeTab === 'skills & langs' && (
                  <AddUserSkills token={token!} skills={userProfile?.skills! as ISkills[]} languages={userProfile?.lang! as IProfileLang[]} />
                )}
              </div>


              {/* Documents Tab */}
              {activeTab === 'documents' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Image */}
                    <div className={`p-6 rounded-lg border-2 border-dashed transition relative ${profile.user_image || imgUrl ? 'bg-green-50 border-green-500' : 'bg-gray-50 border-gray-300 hover:border-blue-500'
                      }`}>
                      <label className="cursor-pointer block text-center h-full flex flex-col items-center justify-center">
                        {(profile.user_image?.base64Image || imgUrl) ? (
                          <div className="relative w-32 h-32 mb-2">
                            <img
                              src={profile.user_image?.base64Image
                                ? `data:image/${profile.user_image.fileExtension?.replace('.', '') || 'jpeg'};base64,${profile.user_image.base64Image}`
                                : (imgUrl ? `${axiosInst.defaults.baseURL}${imgUrl}` : '')}
                              alt="Profile Preview"
                              className="w-32 h-32 object-cover rounded-full border-4 border-white shadow-md mx-auto"
                            />
                          </div>
                        ) : (
                          <Upload className={`w-12 h-12 mx-auto mb-3 ${profile.user_image || imgUrl ? 'text-green-500' : 'text-gray-400'}`} />
                        )}

                        <span className="text-sm font-medium text-gray-700 block mb-2">{t('Profile Image')}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'user_image')}
                          className="hidden"
                        />
                        {(profile.user_image || imgUrl) ? (
                          <div className="mt-2 text-xs text-green-700 font-bold break-all">
                            {profile.user_image?.title || t('Image Uploaded')}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">{t('Click to upload')}</span>
                        )}
                      </label>
                    </div>

                    {/* CV/Resume */}
                    <div className={`p-6 rounded-lg border-2 border-dashed transition relative ${profile.user_cv || cvUrl ? 'bg-green-50 border-green-500' : 'bg-gray-50 border-gray-300 hover:border-blue-500'
                      }`}>
                      <label className="cursor-pointer block text-center h-full flex flex-col items-center justify-center">
                        <FileText className={`w-12 h-12 mx-auto mb-3 ${profile.user_cv || cvUrl ? 'text-green-500' : 'text-gray-400'}`} />
                        <span className="text-sm font-medium text-gray-700 block mb-2">{t('CV/Resume')}</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => handleFileUpload(e, 'user_cv')}
                          className="hidden"
                        />
                        {(profile.user_cv || cvUrl) ? (
                          <div className="mt-2 text-xs text-green-700 font-bold break-all">
                            {profile.user_cv?.title || t('CV Uploaded')}

                            {(profile.user_cv?.base64Image || cvUrl) && (
                              <a
                                href={profile.user_cv?.base64Image
                                  ? `data:application/${profile.user_cv.fileExtension?.replace('.', '') || 'pdf'};base64,${profile.user_cv.base64Image}`
                                  : (cvUrl ? `${axiosInst.defaults.baseURL}${cvUrl}` : '#')}
                                download={profile.user_cv?.title || "resume"}
                                target={cvUrl ? "_blank" : "_self"}
                                rel="noopener noreferrer"
                                className="block mt-1 text-blue-600 underline hover:text-blue-800"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {t('Download/View')}
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">{t('Click to upload')}</span>
                        )}
                      </label>
                    </div>

                    {/* Promo Video */}
                    <div className={`p-6 rounded-lg border-2 border-dashed transition relative ${profile.user_promo || promoUrl ? 'bg-green-50 border-green-500' : 'bg-gray-50 border-gray-300 hover:border-blue-500'
                      }`}>
                      <label className="cursor-pointer block text-center h-full flex flex-col items-center justify-center">
                        <Upload className={`w-12 h-12 mx-auto mb-3 ${profile.user_promo || promoUrl ? 'text-green-500' : 'text-gray-400'}`} />
                        <span className="text-sm font-medium text-gray-700 block mb-2">{t('Promo Video')}</span>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => handleFileUpload(e, 'user_promo')}
                          className="hidden"
                        />
                        {(profile.user_promo || promoUrl) ? (
                          <div className="mt-2 text-xs text-green-700 font-bold break-all">
                            {profile.user_promo?.title || t('Video Uploaded')}
                            {(profile.user_promo?.base64Image || promoUrl) && (
                              <a
                                href={profile.user_promo?.base64Image
                                  ? `data:video/${profile.user_promo.fileExtension?.replace('.', '') || 'mp4'};base64,${profile.user_promo.base64Image}`
                                  : (promoUrl ? `${axiosInst.defaults.baseURL}${promoUrl}` : '#')}
                                download={profile.user_promo?.title || "promo_video"}
                                target={promoUrl ? "_blank" : "_self"}
                                rel="noopener noreferrer"
                                className="block mt-1 text-blue-600 underline hover:text-blue-800"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {t('Download/View')}
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">{t('Click to upload')}</span>
                        )}
                      </label>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>{t('Note')}:</strong> {t('All files are converted for API submission. Maximum file size recommended: 5MB per file.')}
                    </p>
                  </div>
                </div>
              )}
              {/* Submit Button */}
              {activeTab === 'personal' || activeTab === 'documents'   ? <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t font-semibold">
                <button
                  type="button"
                  onClick={() => setProfile({
                    name: '',
                    mobile: '',
                    dob: '',
                    city_id: 0,
                    marital_status_id: 0,
                    military_status_id: 0,
                    exemption_reason_id: 0,
                    car_licence: false,
                    bike_licence: false,
                    passeport_num: '',
                    weight: 0,
                    tall: 0,
                    user_image: null,
                    user_cv: null,
                    user_promo: null
                  })}
                  className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition shadow-sm"
                >
                  {t('Reset')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-2 bg-sky-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {t('Save')}
                </button>
              </div> : null}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileForm;
