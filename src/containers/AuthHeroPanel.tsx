import { FC } from 'react';
import { useTranslation } from 'react-i18next';

const FEATURES = [
  {
    title: 'Thousands of Jobs',
    description: 'Browse opportunities from leading companies',
  },
  {
    title: 'Easy Application',
    description: 'Apply with one click using your profile',
  },
  {
    title: 'Career Growth',
    description: 'Build your career with professional guidance',
  },
];

const AuthHeroPanel: FC = () => {
  const { t } = useTranslation();

  return (
    <div className="lg:col-span-6 col-span-12 lg:block hidden lg:min-h-screen h-full bg-sky-700">
      <div className="flex justify-center w-full items-center mt-5">
        <img src="../../logoNameWhite.png" alt="" width={60} />
        <img src="../../logoWhite.png" alt="" width={60} />
      </div>
      <div className="flex items-center justify-between items-center p-8 mt-20">
        <div className="text-white space-y-6 lg:space-y-6 ">
          <h1 className="text-3xl lg:text-5xl font-bold leading-tight">
            {t("Find Your Dream Job Today")}
          </h1>
          <p className="text-lg lg:text-xl text-sky-100 leading-relaxed">
            {t("Connect with top employers and discover opportunities that match your skills and aspirations")}
          </p>

          <div className="space-y-4 mt-8">
            {FEATURES.map((feature) => (
              <div className="flex items-start gap-3" key={feature.title}>
                <div className="bg-white/20 rounded-full p-2 mt-1">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{t(feature.title)}</h3>
                  <p className="text-sky-100 text-sm">{t(feature.description)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className=" text-xs  mt-40 text-end px-3">
        <div className="text-white">
          All rights reserved to Mattlob 2025
        </div>
      </div>
    </div>
  );
};

export default AuthHeroPanel;
