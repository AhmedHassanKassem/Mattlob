import React, { useEffect, useState } from 'react';
import {  Users, Calendar, Star, Briefcase, Globe, Heart, Share2, Loader2, Edit3 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../Redux/store';
import { useTranslation } from 'react-i18next';
import { ICompanyProfile } from '../../Interfaces/interface';
import { axiosInst } from '../../axios/axios';
import { logError } from '../../Utils/errors';

// interface Job {
//   id: number;
//   title: string;
//   location: string;
//   type: string;
//   salary: string;
//   posted: string;
// }

// interface Review {
//   id: number;
//   author: string;
//   role: string;
//   rating: number;
//   date: string;
//   title: string;
//   pros: string;
//   cons: string;
// }

const CompanyProfile: React.FC = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user.localStorageUser);
  const lang = useSelector((state: RootState) => state.lang.lang);
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'reviews'>('overview');
  // const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [company, setCompany] = useState<ICompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgUrl, setImgUrl] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const response = await axiosInst.get(`api/Profile/ProfileCompany`);
        if (response.data?.data) {
          console.log(response.data.data);
          
          setCompany(response.data.data);
          setImgUrl(response.data.data.user_image.path);
        }
     
      } catch (error) {
        logError('CompanyProfile.fetchProfile', error);
      } finally {
        setLoading(false);
      }
    };
    
    
    if (id) fetchCompany();
  }, [id]);

  // Mock data for jobs and reviews (can be made dynamic later if APIs exist)


  // const toggleSaveJob = (jobId: number) => {
  //   setSavedJobs(prev =>
  //     prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId]
  //   );
  // };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-sky-600" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        {t('Company not found')}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header Banner */}
      <div className="h-48 bg-gradient-to-r from-sky-800 to-indigo-900"></div>

      {/* Company Info Card */}
      <div className="max-w-7xl mx-auto px-4 -mt-24">
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-32 h-32 rounded-2xl bg-white p-2 border-4 border-white shadow-xl -mt-16 md:mt-0 relative overflow-hidden">
              {company.user_image ? (
                <img
                  src={`${axiosInst.defaults.baseURL}${imgUrl}`}
                  alt={company.name}
                  className="w-full h-full object-contain rounded-xl"
                />
              
              ) : (
                <div className="w-full h-full bg-sky-100 flex items-center justify-center text-sky-600 text-4xl font-bold">
                  {company.name.charAt(0)}
                </div>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
                <div>
                  <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{company.name}</h1>
                  <p className="text-gray-600 text-lg mb-4">{company.sub || t('Official Website')}</p>
                  <div className="flex items-center gap-6 flex-wrap">
                    <div className="flex items-center gap-2 px-3 py-1 bg-yellow-50 rounded-full border border-yellow-100">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      <span className="font-bold text-gray-900">{t('4.5')}</span>
                      <span className="text-gray-600 text-sm">({t('120 reviews')})</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-5 h-5 text-sky-600" />
                      <span className="font-medium">{t('2.5K')} {t('Followers')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  {user?.role_id === "2" ? (
                    <Link to={`/complete-cprofile/${id}`} className="px-6 py-3 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 transition shadow-lg flex items-center gap-2 transform hover:scale-105">
                      <Edit3 className="w-5 h-5" />
                      {t('Edit Profile')}
                    </Link>
                  ) : (
                    <>
                      <button className="px-8 py-3 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 transition shadow-lg flex items-center gap-2 transform hover:scale-105">
                        <Heart className="w-5 h-5" />
                        {t('Follow')}
                      </button>
                      <button className="p-3 bg-white border-2 border-gray-100 rounded-2xl hover:bg-gray-50 transition text-gray-400 hover:text-sky-600 shadow-sm">
                        <Share2 className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-sky-600"><Briefcase className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('Speciality')}</p>
                    <p className="text-sm font-semibold text-gray-800">
                      
                      {lang === 'ar' ? company.speciality_field?.ar_name : company.speciality_field?.en_name || t('N/A')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-sky-600"><Users className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('Employees')}</p>
                    <p className="text-sm font-semibold text-gray-800">{t(company.employees_num?.toString() || '') || t('Not specified')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-sky-600"><Calendar className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('Established')}</p>
                    <p className="text-sm font-semibold text-gray-800">{t(company.established || '') || t('N/A')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-sky-600"><Globe className="w-5 h-5" /></div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{t('Website')}</p>
                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[120px]">{t(company.site || '') || t('N/A')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 border border-gray-100">
          <div className="flex border-b border-gray-100 bg-gray-50/50">
            {[
              { id: 'overview', label: t('Overview') },
              { id: 'jobs', label: `${t('Jobs')} (${10})` },
              { id: 'reviews', label: t('Reviews') }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-8 py-5 font-bold transition-all duration-300 ${activeTab === tab.id
                  ? 'text-sky-600 bg-white'
                  : 'text-gray-500 hover:text-gray-900'
                  }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-sky-600 rounded-t-full"></div>
                )}
              </button>
            ))}
          </div>

          <div className="p-10">
            {activeTab === 'overview' && (
              <div className="space-y-12">
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                    <div className="w-2 h-8 bg-sky-600 rounded-full"></div>
                    {t('About Us')}
                  </h2>
                <p className="text-gray-700 text-lg italic leading-relaxed break-words whitespace-pre-line">
  {company?.description?.trim()
    ? company.description
    : t('No description available.')}
</p>

                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                    <div className="w-2 h-8 bg-sky-600 rounded-full"></div>
                    {t('Why Join Us?')}
                  </h2>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { icon: '💼', title: t('Career Growth'), bg: 'bg-blue-50', text: t('Clear career paths and opportunities') },
                      { icon: '🎯', title: t('Balance'), bg: 'bg-purple-50', text: t('Flexible hours and remote options') },
                      { icon: '📚', title: t('Learning'), bg: 'bg-green-50', text: t('Access to training and growth') },
                      { icon: '🏥', title: t('Benefits'), bg: 'bg-orange-50', text: t('Comprehensive wellness packages') }
                    ].map((perk, i) => (
                      <div key={i} className={`${perk.bg} p-6 rounded-2xl border border-white shadow-sm hover:shadow-md transition-all`}>
                        <div className="text-3xl mb-4">{perk.icon}</div>
                        <h3 className="font-bold text-gray-900 mb-2">{perk.title}</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">{perk.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* {activeTab === 'jobs' && (
              <div className="space-y-6">
                {jobs.map(job => (
                  <div key={job.id} className="group border-2 border-gray-100 rounded-3xl p-6 hover:border-sky-200 hover:bg-sky-50/50 transition-all duration-300">
                    <div className="flex justify-between items-start gap-6">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-sky-700 transition-colors">{job.title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm font-medium text-gray-600 mb-4">
                          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-100">
                            <MapPin className="w-4 h-4 text-sky-500" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-100">
                            <Clock className="w-4 h-4 text-sky-500" />
                            <span>{job.type}</span>
                          </div>
                          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-100">
                            <DollarSign className="w-4 h-4 text-sky-500" />
                            <span>{job.salary}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">{t('Posted')} {job.posted}</p>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => toggleSaveJob(job.id)}
                          className={`p-3 rounded-2xl border-2 transition-all duration-300 ${savedJobs.includes(job.id)
                            ? 'bg-sky-600 border-sky-600 text-white shadow-lg'
                            : 'border-gray-100 bg-white text-gray-400 hover:border-sky-600 hover:text-sky-600'
                            }`}
                        >
                          <Heart className={`w-6 h-6 ${savedJobs.includes(job.id) ? 'fill-current' : ''}`} />
                        </button>
                        <button className="px-6 py-3 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 transition shadow-lg flex items-center gap-2">
                          {t('Apply Now')}
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )} */}

            {activeTab === 'reviews' && (
              <div className="space-y-10">
                <div className="bg-gradient-to-br from-sky-50 to-indigo-50 p-8 rounded-3xl border border-white shadow-inner flex flex-col md:flex-row items-center gap-10">
                  <div className="text-center">
                    <div className="text-7xl font-black text-gray-900 mb-2">{t('4.5')}</div>
                    <div className="flex justify-center mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-6 h-6 ${i < 4 ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                      ))}
                    </div>
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{t('120 reviews')}</p>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('Exceptional Workplace')}</h3>
                    <p className="text-gray-600 text-lg leading-relaxed mb-6">
                      {t('Employees rate their experience highly for culture, growth, and leadership.')}
                    </p>
                    <button className="px-8 py-3 bg-sky-600 text-white rounded-2xl font-bold hover:bg-sky-700 transition shadow-lg transform hover:scale-105">
                      {t('Write a Review')}
                    </button>
                  </div>
                </div>

                <div className="grid gap-6">
                  {/* {reviews.map(review => (
                    <div key={review.id} className="border-2 border-gray-100 rounded-3xl p-8 hover:border-sky-100 transition-all duration-300">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
                        <div>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={`w-5 h-5 ${i < review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                              ))}
                            </div>
                            <span className="font-black text-gray-900 text-xl">{review.rating}.0</span>
                          </div>
                          <h3 className="text-2xl font-bold text-gray-900">{review.title}</h3>
                        </div>
                        <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">{review.date}</span>
                      </div>

                      <div className="flex items-center gap-3 text-gray-500 font-bold mb-8 pb-6 border-b border-gray-50">
                        <Users className="w-5 h-5" />
                        <span>{review.author}</span>
                        <span className="text-sky-300">•</span>
                        <span>{review.role}</span>
                      </div>

                      <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <p className="font-bold text-green-700 uppercase tracking-widest text-xs flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            {t('Pros')}
                          </p>
                          <p className="text-gray-700 leading-relaxed italic">{review.pros}</p>
                        </div>
                        <div className="space-y-3">
                          <p className="font-bold text-red-700 uppercase tracking-widest text-xs flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                            {t('Cons')}
                          </p>
                          <p className="text-gray-700 leading-relaxed italic">{review.cons}</p>
                        </div>
                      </div>
                    </div>
                  ))} */}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;
