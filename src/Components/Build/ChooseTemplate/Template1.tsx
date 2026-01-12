import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import {
    ICertification,
    ICountry,
    IResume
} from '../../../Interfaces/interface';
import {
    ExperienceList,
    VolunteersList,
    CourseList,
    EducationList,
    Languages,
    SkillsList,
    SectionWrapper,
    formatDate,
    normalizeLanguages,
    PublicServiceList
} from './SharedTemplateComponents';

interface TemplateProps {
    resume: IResume;
    resumeLang: string;
    accentColor: string;
    isEditable?: boolean;
}

const Template1: FC<TemplateProps> = ({ resumeLang, resume, accentColor, isEditable = false }) => {
    const { t } = useTranslation();


    return (
        <div
            className={`cv-print-area border border-gray-300 p-10 bg-white`}
            dir={resumeLang === "ar" ? 'rtl' : 'ltr'}



        >
            {/* HEADER */}
            <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                <header className="text-center pb-4 mb-4">
                    <h1 className="text-2xl font-bold text-black">{resume.full_name && resume.full_name}</h1>
                    <p className="text-sm text-gray-700 mt-1">
                        {[resume.address_info ? resume.address_info : null,
                        resume.village ? (resume.village?.[`${resumeLang}_name` as keyof ICountry] || resume.village?.en_name) : null,
                        resume.province ? (resume.province?.[`${resumeLang}_name` as keyof ICountry] || resume.province?.en_name) : null,
                        resume.city ? (resume.city?.[`${resumeLang}_name` as keyof ICountry] || resume.city?.en_name) : null,
                        resume.country ? (resume.country?.[`${resumeLang}_name` as keyof ICountry] || resume.country?.en_name) : null,
                        ].filter(Boolean).join(", ")}
                    </p>
                    <div className="flex justify-center gap-6 text-xs text-gray-700 mt-2">
                        <p>{resume.email && resume.email}</p>
                        <p>
                            {resume.phone && (resumeLang === "ar" ? `${resume.phone}+` : `+${resume.phone}`)}
                        </p>
                    </div>
                </header>
            </SectionWrapper>

            {/* OBJECTIVE */}
            <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                <section className="mb-6">
                    <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>
                        {t("objective", { lng: resumeLang })}
                    </h2>
                    <p className="text-sm text-gray-800 text-justify break-words whitespace-normal leading-relaxed">{resume.summary}</p>
                </section>
            </SectionWrapper>

            {/* EXPERIENCE */}
            {resume.work_History && resume.work_History.length > 0 &&
                <SectionWrapper path='/build-resume/work-history' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("experience", { lng: resumeLang })}</h2>
                        <ExperienceList experience={resume.work_History} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            }

            {/* VOLUNTEERS */}
            {resume.volunteers && resume.volunteers.length > 0 &&
                <SectionWrapper path='/build-resume/work-history' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("volunteers", { lng: resumeLang })}</h2>
                        <VolunteersList volunteers={resume.volunteers} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            }
            
            {/* Public Service */}
            {resume.public_service && resume.public_service.length > 0 &&
                <SectionWrapper path='/build-resume/work-history' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("Public Service", { lng: resumeLang })}</h2>
                        <PublicServiceList public={resume.public_service} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            }

            {/* EDUCATION */}
            {resume.education && resume.education.length > 0 &&
                <SectionWrapper path='/build-resume/add-educ' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("education", { lng: resumeLang })}</h2>
                        <EducationList education={resume.education} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            }

            {/* COURSES */}
            {resume.courses && resume.courses.length > 0 &&
                <SectionWrapper path='/build-resume/add-educ' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("courses", { lng: resumeLang })}</h2>
                        <CourseList course={resume.courses!} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            }

            {/* LANGUAGES */}
            {normalizeLanguages(resume.languages).length > 0 && (
                <SectionWrapper path='/build-resume/add-skills' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-6">
                        <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>
                            {t("languages", { lng: resumeLang })}
                        </h2>
                        <Languages languages={normalizeLanguages(resume.languages)} accentColor={accentColor} />
                    </section>
                </SectionWrapper>
            )}

            {/* CERTIFICATIONS */}
            {resume.certifications && resume.certifications.length > 0 && (
                <section className="mt-5">
                    <h2 className="font-extrabold mb-4 flex items-center" >
                        <span className="w-1 h-6 mr-3 rounded" style={{ color: accentColor }}></span>
                        {t("Certifications", { lng: resumeLang })}
                    </h2>
                    <div className="space-y-2">
                        {resume.certifications.map((cert: ICertification, index: number) => (
                            <div key={index} className="text-gray-700">
                                <span className="font-medium">{cert.name}</span>
                                {cert.issuer && <span className="text-gray-500"> - {cert.issuer}</span>}
                                {cert.date && <span className="text-gray-500"> ({cert.date})</span>}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* SKILLS */}
            <SectionWrapper path='/build-resume/add-skills' isEditable={isEditable} accentColor={accentColor}>
                {resume.skills && resume.skills.length > 0 && <section className="mb-6">
                    <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>{t("skills", { lng: resumeLang })}</h2>
                    <SkillsList skills={resume.skills} accentColor={accentColor} />
                </section>}
            </SectionWrapper>

            {/* PERSONAL INFO */}
            <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                <section className="mb-6">
                    <h2 className="font-extrabold text-black text-lg mb-1 border-b pb-1" style={{ color: accentColor }}>
                        {t("personal information", { lng: resumeLang })}
                    </h2>
                    <ul className="text-sm text-gray-800 leading-relaxed list-disc mx-5">
                        {resume.birth_date && <li>{t("Date of birth", { lng: resumeLang })} : {formatDate(resume.birth_date, resumeLang!)}</li>}
                        {resume.military_status && resume.gender && <li>{t(resume.gender === t("Male") ? "Military status" : "Public service", { lng: resumeLang })} :  {t(resume.military_status, { lng: resumeLang })}</li>}
                        {resume.marital_status && <li>{t("Marital status", { lng: resumeLang })} : {t(resume.marital_status, { lng: resumeLang })}</li>}
                    </ul>
                </section>
            </SectionWrapper>
        </div>
    );
};

export default Template1;
