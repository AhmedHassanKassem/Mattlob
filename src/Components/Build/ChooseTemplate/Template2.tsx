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
    normalizeLanguages
} from './SharedTemplateComponents';

interface TemplateProps {
    resume: IResume;
    accentColor: string;
    resumeLang: string;
    isEditable?: boolean;
}

const Template2: FC<TemplateProps> = ({ resumeLang, resume, accentColor, isEditable = false }) => {
    const { t } = useTranslation();


    return (
        <div
            className={`cv-print-area border border-gray-300 grid grid-cols-12 bg-white`}
            dir={resumeLang === "ar" ? 'rtl' : 'ltr'}
        >
            {/* Sidebar (Left Column in LTR, Right in RTL) */}
            <div className="col-span-4 bg-gray-50 text-gray-800 p-5 border-e border-gray-200">
                {/* Image Section */}
                <div className="flex justify-center mb-6">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg" style={{ borderColor: accentColor }}>
                        {resume.image?.base64Image ? (
                            <img src={resume.image.base64Image} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                <span>No Img</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* PERSONAL INFO */}
                <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-8">
                        <h2 className="font-bold text-lg mb-3 uppercase tracking-wider" style={{ color: accentColor }}>
                            {t("personal information", { lng: resumeLang })}
                        </h2>
                        <ul className="text-sm space-y-2">
                            {resume.birth_date && <li><span className="font-semibold block text-xs text-gray-500">{t("Date of birth", { lng: resumeLang })}</span> {formatDate(resume.birth_date, resumeLang!)}</li>}
                            {resume.military_status && resume.gender && <li><span className="font-semibold block text-xs text-gray-500">{t(resume.gender === t("Male") ? "Military status" : "Public service", { lng: resumeLang })}</span> {t(resume.military_status, { lng: resumeLang })}</li>}
                            {resume.marital_status && <li><span className="font-semibold block text-xs text-gray-500">{t("Marital status", { lng: resumeLang })}</span> {t(resume.marital_status, { lng: resumeLang })}</li>}
                            {resume.address_info && <li><span className="font-semibold block text-xs text-gray-500">{t("Address", { lng: resumeLang })}</span> {resume.address_info}</li>}
                            {resume.email && <li><span className="font-semibold block text-xs text-gray-500">{t("Email", { lng: resumeLang })}</span> {resume.email}</li>}
                            {resume.phone && <li><span className="font-semibold block text-xs text-gray-500">{t("Phone", { lng: resumeLang })}</span> {resume.phone && (resumeLang === "ar" ? `${resume.phone}+` : `+${resume.phone}`)}</li>}
                        </ul>
                    </section>
                </SectionWrapper>

                {/* SKILLS */}
                <SectionWrapper path='/build-resume/add-skills' isEditable={isEditable} accentColor={accentColor}>
                    {resume.skills && resume.skills.length > 0 && <section className="mb-8">
                        <h2 className="font-bold text-lg mb-3 uppercase tracking-wider" style={{ color: accentColor }}>{t("skills", { lng: resumeLang })}</h2>
                        <SkillsList skills={resume.skills} accentColor={accentColor} />
                    </section>}
                </SectionWrapper>

                {/* LANGUAGES */}
                {normalizeLanguages(resume.languages).length > 0 && (
                    <SectionWrapper path='/build-resume/add-skills' isEditable={isEditable} accentColor={accentColor}>
                        <section className="mb-8">
                            <h2 className="font-bold text-lg mb-3 uppercase tracking-wider" style={{ color: accentColor }}>
                                {t("languages", { lng: resumeLang })}
                            </h2>
                            <Languages languages={normalizeLanguages(resume.languages)} accentColor={accentColor} />
                        </section>
                    </SectionWrapper>
                )}
            </div>

            {/* Main Content (Right Column in LTR, Left in RTL) */}
            <div className="col-span-8 p-8">
                {/* HEADER */}
                <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                    <header className="border-b-2 pb-5 mb-8" style={{ borderColor: accentColor }}>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 uppercase tracking-tight">{resume.full_name && resume.full_name}</h1>
                        <p className="text-lg text-gray-600 font-medium">
                            {[
                                resume.city?.[`${resumeLang}_name` as keyof ICountry] || resume.city?.en_name,
                                resume.country?.[`${resumeLang}_name` as keyof ICountry] || resume.country?.en_name,
                            ].filter(Boolean).join(", ")}
                        </p>
                    </header>
                </SectionWrapper>

                {/* OBJECTIVE */}
                <SectionWrapper path='/build-resume/fill-data' isEditable={isEditable} accentColor={accentColor}>
                    <section className="mb-8">
                        <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                            <span className="bg-gray-100 p-1 rounded-md me-2">📝</span>
                            {t("objective", { lng: resumeLang })}
                        </h2>
                        <p className="text-sm text-gray-700  leading-relaxed   break-words max-w-full">{resume.summary}</p>
                    </section>
                </SectionWrapper>

                {/* EXPERIENCE */}
                {resume.work_History && resume.work_History.length > 0 &&
                    <SectionWrapper path='/build-resume/work-history' isEditable={isEditable} accentColor={accentColor}>
                        <section className="mb-8">
                            <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                                <span className="bg-gray-100 p-1 rounded-md me-2">💼</span>
                                {t("experience", { lng: resumeLang })}
                            </h2>
                            <ExperienceList experience={resume.work_History} accentColor={accentColor} />
                        </section>
                    </SectionWrapper>
                }

                {/* EDUCATION */}
                {resume.education && resume.education.length > 0 &&
                    <SectionWrapper path='/build-resume/add-educ' isEditable={isEditable} accentColor={accentColor}>
                        <section className="mb-8">
                            <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                                <span className="bg-gray-100 p-1 rounded-md me-2">🎓</span>
                                {t("education", { lng: resumeLang })}
                            </h2>
                            <EducationList education={resume.education} accentColor={accentColor} />
                        </section>
                    </SectionWrapper>
                }

                {/* COURSES */}
                {resume.courses && resume.courses.length > 0 &&
                    <SectionWrapper path='/build-resume/add-educ' isEditable={isEditable} accentColor={accentColor}>
                        <section className="mb-8">
                            <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                                <span className="bg-gray-100 p-1 rounded-md me-2">📚</span>
                                {t("courses", { lng: resumeLang })}
                            </h2>
                            <CourseList course={resume.courses!} accentColor={accentColor} />
                        </section>
                    </SectionWrapper>
                }

                {/* VOLUNTEERS */}
                {resume.volunteers && resume.volunteers.length > 0 &&
                    <SectionWrapper path='/build-resume/work-history' isEditable={isEditable} accentColor={accentColor}>
                        <section className="mb-8">
                            <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                                <span className="bg-gray-100 p-1 rounded-md me-2">🤝</span>
                                {t("volunteers", { lng: resumeLang })}
                            </h2>
                            <VolunteersList volunteers={resume.volunteers} accentColor={accentColor} />
                        </section>
                    </SectionWrapper>
                }

                {/* CERTIFICATIONS */}
                {resume.certifications && resume.certifications.length > 0 && (
                    <section className="mb-8">
                        <h2 className="font-bold text-xl mb-4 flex items-center uppercase tracking-wider" style={{ color: accentColor }}>
                            <span className="bg-gray-100 p-1 rounded-md me-2">🏅</span>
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

            </div>
        </div>
    );
};

export default Template2;
