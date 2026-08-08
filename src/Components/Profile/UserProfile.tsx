import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, GraduationCap, FileText, Heart, Shield, Car, Video, Activity, Loader2, Calendar, Edit3 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../Redux/store';
import { useTranslation } from 'react-i18next';
import { IProfile } from '../../Interfaces/interface';
import { axiosInst } from '../../axios/axios';
import { logError } from '../../Utils/errors';

const UserProfile: React.FC = () => {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const user = useSelector((state: RootState) => state.user.localStorageUser);
  const [profile, setProfile] = useState<IProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgUrl, setImgUrl] = useState("");

  const lang = i18n.language; // 'ar' or 'en'
  const getName = (obj: any) => lang === 'ar' ? obj?.ar_name : obj?.en_name;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axiosInst.get(`api/Profile/ProfileUser`);
        if (response.data?.data) {
          const data = response.data.data;
          setProfile(data);
          setImgUrl(data.user_image?.path || "");
        }
      } catch (error) {
        logError('UserProfile.fetchProfile', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProfile();
  }, [id, lang]);

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const InfoCard: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string | number | boolean | null;
  }> = ({ icon, label, value }) => (
    <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all">
      <div className="text-blue-600 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{t(label)}</p>
        <p className="text-sm text-gray-900 break-words font-semibold">
          {value === true ? t('Yes') : value === false ? t('No') : (value || <span className="text-gray-400 italic">{t('Not provided')}</span>)}
        </p>
      </div>
    </div>
  );


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        {t('Profile not found')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6 border border-gray-100 flex lg:flex-row flex-col lg:gap-0 gap-5 justify-between items-center">
          <div className='flex gap-5 items-center'>
            <div className="w-32 h-32 bg-sky-200 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg overflow-hidden shrink-0">
              {profile.user_image ? (
                <img src={profile.user_image?.base64Image
                  ? `data:image/${profile.user_image.fileExtension?.replace('.', '') || 'jpeg'};base64,${profile.user_image.base64Image}`
                  : (imgUrl ? `${axiosInst.defaults.baseURL}${imgUrl}` : '')} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <span>{profile.name.split(' ').map(n => n[0]).join('').toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{profile.name}</h1>
              <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>{user?.email}</span>
                </div>
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <span>{profile.mobile}</span>
                </div>
              </div>
            </div>
          </div>
          <div>
            <Link to={`/complete-uprofile/${id}`} className="px-6 py-3 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 transition shadow-lg flex items-center gap-2 transform hover:scale-105">
              <Edit3 className="w-5 h-5" />
              {t('Edit Profile')}
            </Link>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Personal Information")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=personal`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoCard icon={<User className="w-5 h-5" />} label="Full Name" value={profile.name} />
            <InfoCard icon={<Calendar className="w-5 h-5" />} label="Date of Birth" value={formatDate(profile.dob)} />
            <InfoCard icon={<Heart className="w-5 h-5" />} label="Marital status" value={t(profile.marital_status?.[lang === 'ar' ? 'ar_name' : 'en_name'] || t('Not Applicable'))} />
            <InfoCard icon={<FileText className="w-5 h-5" />} label="Passport Number" value={profile.passeport_num} />
            <InfoCard icon={<Activity className="w-5 h-5" />} label="Weight" value={profile.weight ? `${profile.weight} ${t('kg')}` : null} />
            <InfoCard icon={<Activity className="w-5 h-5" />} label="Height" value={profile.tall ? `${profile.tall} ${t('cm')}` : null} />
          </div>
        </div>

        {/* Professional Information (Experience) */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Experience")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=professional`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>

        
        

          {/* Experience List */}
          {profile.experience && profile.experience.length > 0 ? (
            <div className="space-y-4">
              
              {profile.experience.map((exp: any, index: number) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-100 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-gray-900">{getName(exp.jobTitle) || exp.job_title_name}</h4>
                      <p className="text-sm text-gray-600 font-medium">{exp.company}</p>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(exp.from_date)} - {exp.is_working_now ? t('Present') : formatDate(exp.to_date)}
                    </div>
                  </div>
                  {exp.job_description && (
                    <p className="text-sm text-gray-600 mt-2">{exp.job_description}</p>
                  )}
                  <div className="mt-2 flex gap-2 text-xs text-gray-500">
                    {exp.is_remote ? <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">{t('Remote')}</span> : (
                      <span>{lang === 'ar' ? exp.city_ar_name : exp.city_en_name}, {lang === 'ar' ? exp.country_ar_name : exp.country_en_name}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">{t('No additional experiences added.')}</p>
          )}
        </div>

        {/* Education */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Education")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=educations`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>

          {profile.education && profile.education.length > 0 ? (
            <div className="space-y-4">
              {profile.education.map((edu: any, index: number) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-100 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row justify-between gap-2 mb-2">
                    <h4 className="font-bold text-gray-900">{lang === 'ar' ? edu.speciality_ar_name : edu.speciality_en_name}</h4>
                    <span className="text-sm text-gray-500">{formatDate(edu.from_date)} - {edu.to_date ? formatDate(edu.to_date) : t('Present')}</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">
                    {edu.edu_type_id === 1 ? t('University') : t('Institute')}: {lang === 'ar' ? edu.university_institute_ar_name : edu.university_institute_en_name}
                  </p>
                  {edu.college_id ? (
                    <p className="text-sm text-gray-600">{t('College')}: {lang === 'ar' ? edu.college_ar_name : edu.college_en_name}</p>
                  ) : null}
                  <p className="text-sm text-gray-500 mt-1">{t('Education Level')}: {lang === 'ar' ? edu.edu_type_ar_name :edu.edu_type_en_name}</p>
                <div className="mt-2 flex gap-2 text-xs text-gray-500">
                    {edu.is_remote ? <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">{t('Remote')}</span> : (
                      <span>{lang === 'ar' ? edu.city_ar_name : edu.city_en_name}, {lang === 'ar' ? edu.country_ar_name : edu.country_en_name}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <InfoCard icon={<GraduationCap className="w-5 h-5" />} label="Education" value={t('No education added')} />
          )}
        </div>

        {/* Skills & Languages */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Skills & Languages")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=skills & langs`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Skills */}
            <div>
              <h3 className="text-md font-semibold text-gray-700 mb-3">{t("Skills")}</h3>
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill: any, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      {getName(skill)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">{t('No skills added')}</p>
              )}
            </div>

            {/* Languages */}
            <div>
              <h3 className="text-md font-semibold text-gray-700 mb-3">{t("Languages")}</h3>
              {profile.lang && profile.lang.length > 0 ? (
                <div className="space-y-2">
                  {profile.lang.map((langItem: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                      <span className="font-medium text-gray-800">{getName(langItem)}</span>
                      <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full">
                        {langItem.proficiency_en_name} {/* Proficiency usually standard names? Or need translation? */}
                        {/* Using proficiency_en_name for now, or check for ar_name if exists */}
                        {/* {lang === 'ar' ? langItem.proficiency_ar_name : langItem.proficiency_en_name} */}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">{t('No languages added')}</p>
              )}
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Documents")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=documents`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoCard icon={<FileText className="w-5 h-5" />} label="CV" value={profile.user_cv ? t('Available') : null} />
            <InfoCard icon={<Video className="w-5 h-5" />} label="Promo Video" value={profile.user_promo ? t('Available') : null} />
          </div>
        </div>

        {/* Security / Additional (Military, License) */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b-2 border-blue-500 pb-2">
            <h2 className="text-lg font-semibold text-gray-800">{t("Additional Information")}</h2>
            <Link to={`/complete-uprofile/${id}?tab=security`} className="text-green-600 hover:text-green-700 flex items-center gap-1">
              <Edit3 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('Edit')}</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <InfoCard icon={<Shield className="w-5 h-5" />} label="Military status" value={profile.military_status?.[lang === 'ar' ? 'ar_name' : 'en_name'] || t('Not Applicable')} />
            <InfoCard icon={<Shield className="w-5 h-5" />} label="Military Reason" value={profile.exexemption_reason?.[lang === 'ar' ? 'ar_name' : 'en_name'] || t('Not Applicable')} />
            <InfoCard icon={<Car className="w-5 h-5" />} label="Car License" value={profile.car_licence} />
            <InfoCard icon={<Car className="w-5 h-5" />} label="Bike License" value={profile.bike_licence} />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 py-4">
          {t('Profile last updated')}: {formatDate(profile.last_update)}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
