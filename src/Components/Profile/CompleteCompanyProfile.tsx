import React, { useEffect, useState } from 'react';
import { Building2, FileText, Upload, Globe, Loader2 } from 'lucide-react';

import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useParams } from 'react-router-dom';
import { ICompanyProfile, IImage } from '../../Interfaces/interface';
import { axiosInst } from '../../axios/axios';
import Input from '../../Containers/Input';
import Select from '../../Containers/Select';
import { useSelector } from 'react-redux';
import { RootState } from '../../Redux/store';
import SecurityInfo from './SecurityInfo';

const CompanyProfileForm: React.FC = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [specialties, setSpecialties] = useState<{ id: number; ar_name: string; en_name: string }[]>([]);
  const lang = useSelector((state: RootState) => state.lang.lang);
  const [imgUrl, setImgUrl] = useState("");
  const [imgId, setImgId] = useState(0);

  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');

  const [profile, setProfile] = useState<Partial<ICompanyProfile>>({
    name: '',
    mobile: '',
    description: '',
    speciality_id: 0,
    user_image: null,
    employees_num: 0,
    established: '',
    site: '',
    sub: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ICompanyProfile, string>>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const specsRes = await axiosInst.get('/api/Profile/GetWorkFieldSpeciality');
        const profileRes = await axiosInst.get(`api/Profile/ProfileCompany`);

        if (specsRes.data?.data) {
          setSpecialties(specsRes.data.data);
        }



        if (profileRes.data?.data) {
          const data = profileRes.data.data;

          setProfile({
            name: data.name ?? '',
            mobile: data.mobile ?? '',
            description: data.description ?? '',
            speciality_id: data.speciality_id ?? 0,
            employees_num: data.employees_num ?? 0,
            established: data.established ?? '',
            user_image: data.user_image ?? null,
            site: data.site ?? '',
            sub: data.sub ?? ''
          });
          setImgId(profileRes.data.data.user_image?.id || "");
          if (profileRes.data.data.user_image?.path) {
            setImgUrl(profileRes.data.data.user_image.path);
          }
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(t('Failed to load company data'));
      } finally {
        setFetching(false);
      }
    };

    fetchData();
  }, [id, t]);

  const handleChange = (field: keyof ICompanyProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };



  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.warning(t('File size should be less than 5MB'));
      return;
    }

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

      handleChange('user_image', imageData);
      toast.success(`${file.name} ${t('uploaded successfully')}`);
      setImgId(0)
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ICompanyProfile, string>> = {};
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

    setErrors(newErrors);
    return isValid;
  };

  const onSubmit = async (e: React.FormEvent) => {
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
        description: profile.description ?? '',
        speciality_id: profile.speciality_id ?? 0,
        employees_num: profile.employees_num ?? 0,
        established: profile.established
          ? new Date(profile.established).toISOString()
          : null,
        site: profile.site ?? '',
        sub: profile.sub ?? '',
        user_image: imgId > 0 ? null : profile.user_image
      };

      const response = await axiosInst.put(
        `/api/Profile/CompanyEdit`,
        updatedProfile,
        {
          params: { image_id: imgId }
        }
      );

      if (response.status === 200) {
        toast.success(t('Company profile updated successfully'));
      }
    } catch (error: any) {
      const message = error.response?.data?.message || t('Update failed. Please try again.');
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-blue-100">
          {/* Header */}
          <div className="bg-sky-700 px-10 py-10 text-white relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-4xl font-extrabold flex items-center gap-4">
                <Building2 className="w-10 h-10 text-blue-200" />
                {t('Company Registration')}
              </h1>
              <p className="text-blue-100 mt-3 text-lg opacity-90">
                {t('Establish your professional company presence')}
              </p>
            </div>
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          </div>

          {/* Tabs */}
          <div className="flex border-b bg-gray-50">
            <button
              onClick={() => setActiveTab('profile')}
              type="button"
              className={`flex-1 py-4 text-center font-medium transition-colors ${activeTab === 'profile'
                ? 'text-sky-700 border-b-2 border-sky-700 bg-white'
                : 'text-gray-500 hover:text-sky-700'
                }`}
            >
              <FileText className="w-5 h-5 inline mx-2" />
              {t('Basic Information')}
            </button>
            <button
              onClick={() => setActiveTab('security')}
              type="button"
              className={`flex-1 py-4 text-center font-medium transition-colors ${activeTab === 'security'
                ? 'text-sky-700 border-b-2 border-sky-700 bg-white'
                : 'text-gray-500 hover:text-sky-700'
                }`}
            >
              <Globe className="w-5 h-5 inline mx-2" />
              {t('Security Information')}
            </button>
          </div>

          {activeTab === 'profile' ? (
            <form onSubmit={onSubmit} className="p-10 space-y-10">
              {/* Basic Info Section */}
              <section>
                <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3 border-b pb-4 border-gray-100">
                  <FileText className="w-6 h-6 text-sky-600" />
                  {t('Basic Information')}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Input
                      label={t('Company Name')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className={`w-full px-5 py-3 bg-gray-50 border-2 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 ${errors.name ? 'border-red-300' : 'border-gray-100 focus:border-sky-500'}`}
                      placeholderType={t('Enter official company name')}
                      value={profile.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      errorMessage={errors.name}
                      type="text"
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label={t('Mobile Number')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className={`w-full  px-5 py-3 bg-gray-50 border-2 rounded-2xl focus:bg-white focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-300 ${errors.mobile ? 'border-red-300' : 'border-gray-100 focus:border-sky-500'}`}
                      placeholderType="01234567890"
                      value={profile.mobile}
                      onChange={(e) => handleChange('mobile', e.target.value)}
                      errorMessage={errors.mobile}
                      type="tel"
                    />
                  </div>
                </div>
              </section>

              {/* Company Details Section */}
              <section className="bg-blue-50/30 p-8 rounded-3xl border border-blue-50">
                <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center gap-3">
                  <Globe className="w-6 h-6 text-sky-600" />
                  {t('Company Details')}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <Select
                      label={t('Speciality')}
                      labelClassname="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className="w-full px-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300 appearance-none cursor-pointer"
                      value={profile.speciality_id}
                      onChange={(e) => handleChange('speciality_id', Number(e.target.value))}
                      forSelect={t('Select Industry')}
                      oneValue={
                        <>
                          {specialties.map(spec => (
                            <option key={spec.id} value={spec.id}>
                              {lang === 'en' ? spec.en_name : spec.ar_name}
                            </option>
                          ))}
                        </>
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label={t('Employees Number')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className="w-full px-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300"
                      placeholderType="e.g. 50"
                      value={profile.employees_num}
                      onChange={(e) => handleChange('employees_num', Number(e.target.value))}
                      type="number"
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label={t('Established Date')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className="w-full pl-12 pr-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300"
                      value={profile.established}
                      onChange={(e) => handleChange('established', e.target.value)}
                      type="date"
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label={t('Website URL')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className="w-full pl-12 pr-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300"
                      placeholderType="https://company.com"
                      value={profile.site}
                      onChange={(e) => handleChange('site', e.target.value)}
                      type="url"
                    />
                  </div>

                  <div className="space-y-2">
                    <Input
                      label={t('Subject')}
                      labelClass="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1"
                      className="w-full px-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300"
                      placeholderType={t('Enter subject')}
                      value={profile.sub}
                      onChange={(e) => handleChange('sub', e.target.value)}
                      type="text"
                    />
                  </div>
                </div>

                <div className="mt-8 space-y-2">
                  <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider ml-1">{t('Description')}</label>
                  <textarea
                    value={profile.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={4}
                    className="w-full px-5 py-3 bg-white border-2 border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-sky-500 outline-none transition-all duration-300 resize-none"
                    placeholder={t('Tell us more about your company mission and vision...')}
                  />
                </div>
              </section>

              {/* Logo Section */}
              <section className="bg-gray-50 p-8 rounded-3xl border-2 border-dashed border-gray-200 hover:border-sky-400 transition-colors duration-300">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className={`p-6 rounded-full mb-4 shadow-inner ${profile.user_image ? 'bg-green-100' : 'bg-white'}`}>
                    {profile.user_image ? (
                      // If we have a local upload object with base64, show it. Or show remote.
                      // The original code used imgUrl for remote.
                      // The new logic: if profile.user_image.base64Image exists, show that?
                      // Or just rely on imgUrl for remote and if local specific logic.
                      // Actually, I can just use a helper here or simplified display.
                      // But let's stick to the previous pattern: 
                      // profile.user_image might be an object from server (with path) OR new object (with base64).
                      // If it has base64, use it. If not, use path + baseURL.
                      <img
                        src={profile.user_image.base64Image
                          ? `data:image/${profile.user_image.fileExtension?.replace('.', '')};base64,${profile.user_image.base64Image}`
                          : (imgUrl ? `${axiosInst.defaults.baseURL}${imgUrl}` : '')}
                        alt="Logo Preview"
                        className="w-20 h-20 object-contain rounded-xl"
                      />
                    ) : (
                      <Upload className="w-12 h-12 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{t('Company Logo')}</h3>
                    <p className="text-gray-500 mt-2 mb-6">{t('Drag and drop or click to upload brand logo')}</p>
                    <input
                      type="file"
                      id="logo-upload"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="logo-upload"
                      className="cursor-pointer px-8 py-3 bg-white border-2 border-sky-600 text-sky-600 rounded-xl font-bold hover:bg-sky-600 hover:text-white transition-all duration-300 shadow-sm inline-block"
                    >
                      {profile.user_image ? t(' Change Logo') : t('Select Logo')}
                    </label>
                    {profile.user_image && (
                      <p className="mt-3 text-sm text-green-600 font-bold">✓ {profile.user_image.title || 'Attached'}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row gap-6 pt-10 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setProfile({
                    name: '',
                    mobile: '',
                    description: '',
                    speciality_id: 0,
                    user_image: null,
                    employees_num: 0,
                    established: '',
                    site: '',
                    sub: ''
                  })}
                  className="flex-1 py-3 px-8 border-2 border-gray-200 text-gray-600 rounded-2xl font-bold hover:bg-gray-50 hover:border-gray-300 transition-all duration-300"
                >
                  {t('Reset Form')}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] py-3 px-8 bg-gradient-to-r from-sky-600 to-indigo-700 text-white rounded-2xl font-bold shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="w-6 h-6 animate-spin text-white" /> : null}
                  {t('Save Company Profile')}
                </button>
              </div>
            </form>
          ) : (
            <SecurityInfo />
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyProfileForm;
