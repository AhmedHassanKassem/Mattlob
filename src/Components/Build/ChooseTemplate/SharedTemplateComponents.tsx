import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../../Redux/store';
import {
    ICountry,
    ICourse,
    IEducation,
    IExperience,
    ILanguage,
    ISkills,
    IVolunteer
} from '../../../Interfaces/interface';
import EditableSection from '../../../Containers/EditableSection';

// --- Helper Functions ---

export const getMonthName = (monthIndex: number) => {
    if (monthIndex < 0 || monthIndex > 11 || isNaN(monthIndex)) return undefined;
    const months = [
        { en: "January", ar: "يناير", fr: "Janvier", de: "Januar" },
        { en: "February", ar: "فبراير", fr: "Février", de: "Februar" },
        { en: "March", ar: "مارس", fr: "Mars", de: "März" },
        { en: "April", ar: "أبريل", fr: "Avril", de: "April" },
        { en: "May", ar: "مايو", fr: "Mai", de: "Mai" },
        { en: "June", ar: "يونيو", fr: "Juin", de: "Juni" },
        { en: "July", ar: "يوليو", fr: "Juillet", de: "Juli" },
        { en: "August", ar: "أغسطس", fr: "Août", de: "August" },
        { en: "September", ar: "سبتمبر", fr: "Septembre", de: "September" },
        { en: "October", ar: "أكتوبر", fr: "Octobre", de: "Oktober" },
        { en: "November", ar: "نوفمبر", fr: "Novembre", de: "November" },
        { en: "December", ar: "ديسمبر", fr: "Décembre", de: "Dezember" },
    ];
    return months[monthIndex];
};

export const toArabicNumbers = (input: string | number | undefined | null, lang: string) => {
    if (!input) return "";
    if (lang !== 'ar') return input;
    const enToArMap: Record<string, string> = {
        "0": "٠", "1": "١", "2": "٢", "3": "٣", "4": "٤",
        "5": "٥", "6": "٦", "7": "٧", "8": "٨", "9": "٩"
    };
    return input.toString().replace(/[0-9]/g, (d) => enToArMap[d]);
};

export const formatDate = (date: string | number, lang: string) => {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "Invalid date";
    const day = String(d.getDate()).padStart(2, "0");
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    const months: any = {
        ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
        en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        fr: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"],
        de: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"]
    };
    const currentMonths = months[lang] || months['en'];
    if (lang === "ar") {
        return `${toArabicNumbers(day, lang)} ${currentMonths[monthIndex]} ${toArabicNumbers(year, lang)}`;
    }
    return `${day} ${currentMonths[monthIndex]} ${year}`;
};

export const normalizeLanguages = (languages: any): ILanguage[] => {
    if (!languages) return [];
    if (Array.isArray(languages)) return languages;
    try {
        if (typeof languages === "string") {
            const parsed = JSON.parse(languages);
            return Array.isArray(parsed) ? parsed : [];
        }
    } catch {
        return [];
    }
    return [];
};

// --- Shared Components ---

export const ExperienceList: FC<{ experience?: IExperience[], accentColor: string }> = ({ experience }) => {
    const { t } = useTranslation("cv");
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-4">
            {(Array.isArray(experience) ? experience : []).map((item, i) => (
                <div key={i}>
                    <h3 className="text-gray-800 font-bold">
                        {item.role?.[`${resumeLang}_name` as keyof typeof item.role] || item.role?.en_name}
                        {item.employmentType && <span className="text-sm font-normal text-gray-600"> - {t(item.employmentType, { lng: resumeLang })}</span>}
                    </h3>
                    {item.company && item.from_year && (
                        <p className="text-sm">
                            {item.company} | {toArabicNumbers(item.from_year, resumeLang)} -
                            {item.present
                                ? t("Present", { lng: resumeLang })
                                : " " + (toArabicNumbers(item.to_year, resumeLang))}
                        </p>
                    )}
                    <p className="text-sm text-gray-700 mt-1 font-bold">
                        {[item.address_info ? item.address_info : null,
                        item.village ? (item.village?.[`${resumeLang}_name` as keyof ICountry] || item.village?.en_name) : null,
                        item.province ? (item.province?.[`${resumeLang}_name` as keyof ICountry] || item.province?.en_name) : null,
                        item.city ? (item.city?.[`${resumeLang}_name` as keyof ICountry] || item.city?.en_name) : null,
                        item.country ? (item.country?.[`${resumeLang}_name` as keyof ICountry] || item.country?.en_name) : null,
                        ].filter(Boolean).join(", ")}
                    </p>
                    <p className="text-sm text-black text-justify break-words whitespace-normal">{item.details}</p>
                </div>
            ))}
        </div>
    );
};

export const VolunteersList: FC<{ volunteers?: IVolunteer[], accentColor: string }> = ({ volunteers }) => {
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-4">
            {(Array.isArray(volunteers) ? volunteers : []).map((item, i) => (
                <div key={i}>
                    <h3 className="text-black font-bold">{item.role}</h3>
                    {item.company && item.from_year && (
                        <p className="text-sm">
                            {item.company} | {toArabicNumbers(item.from_year, resumeLang)} -
                            {" " + (toArabicNumbers(item.to_year, resumeLang))}
                        </p>
                    )}
                    <p className="text-sm text-gray-700 mt-1 font-bold">
                        {[
                            item.city ? (item.city?.[`${resumeLang}_name` as keyof ICountry] || item.city?.en_name) : null,
                            item.country ? (item.country?.[`${resumeLang}_name` as keyof ICountry] || item.country?.en_name) : null,
                        ].filter(Boolean).join(" - ")}
                    </p>
                    <p className="text-sm text-gray-700 text-justify break-words whitespace-normal">{item.details}</p>
                </div>
            ))}
        </div>
    );
};
export const PublicServiceList: FC<{ public?: IVolunteer[], accentColor: string }> = ({ public: publicS }) => {
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-4">
            {(Array.isArray(publicS) ? publicS : []).map((item, i) => (
                <div key={i}>
                    <h3 className="text-black font-bold">{item.role}</h3>
                    {item.company && item.from_year && (
                        <p className="text-sm">
                            {item.company} | {toArabicNumbers(item.from_year, resumeLang)} -
                            {" " + (toArabicNumbers(item.to_year, resumeLang))}
                        </p>
                    )}
                    <p className="text-sm text-gray-700 mt-1 font-bold">
                        {[
                            item.city ? (item.city?.[`${resumeLang}_name` as keyof ICountry] || item.city?.en_name) : null,
                            item.country ? (item.country?.[`${resumeLang}_name` as keyof ICountry] || item.country?.en_name) : null,
                        ].filter(Boolean).join(" - ")}
                    </p>
                    <p className="text-sm text-gray-700 text-justify break-words whitespace-normal">{item.details}</p>
                </div>
            ))}
        </div>
    );
}

export const CourseList: FC<{ course?: ICourse[], accentColor: string }> = ({ course }) => {
    const { t } = useTranslation("cv");
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-4">
            {(Array.isArray(course) ? course : []).map((item, i) => (
                <div key={i}>
                    <div className='flex justify-between'>
                        <h3 className="text-black font-bold">{item.course_name}</h3>
                        {item.from_year && (
                            <p className="text-xs text-gray-700">
                                {(() => {
                                    const fromMonth = getMonthName(Number(item.from_month) - 1);
                                    const toMonth = item.to_month === "Present"
                                        ? { en: "Present", ar: t("Present", { lng: resumeLang }), fr: t("Present", { lng: resumeLang }), de: t("Present", { lng: resumeLang }) }
                                        : getMonthName(Number(item.to_month) - 1);

                                    const fMonth = fromMonth?.[resumeLang as 'en' | 'ar' | 'fr' | 'de'] || fromMonth?.en;
                                    const tMonth = (toMonth as any)?.[resumeLang as 'en' | 'ar' | 'fr' | 'de'] || (toMonth as any)?.en;

                                    return `${fMonth}, ${toArabicNumbers(item.from_year, resumeLang)} - ${tMonth}, ${item.to_year ? toArabicNumbers(item.to_year, resumeLang) : ""}`;
                                })()}
                            </p>
                        )}
                    </div>
                    {item.institution && <p className="text-sm">{item.institution} </p>}
                    <p className="text-sm font-bold">
                        {item.city?.[`${resumeLang}_name` as keyof ICountry] || item.city?.en_name} - {item.country?.[`${resumeLang}_name` as keyof ICountry] || item.country?.en_name}
                    </p>
                    <p className="text-sm text-gray-700">{item.details}</p>
                </div>
            ))}
        </div>
    );
};

export const EducationList: FC<{ education?: IEducation[], accentColor: string }> = ({ education }) => {
    const { t } = useTranslation("cv");
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-3">
            {(Array.isArray(education) ? education : []).map((item, i) => (
                <div key={i}>
                    <div className='flex justify-between'>
                        <div className='font-bold'>
                            <p className="text-sm">{item.edu_level === "1" ? (item.college?.[`${resumeLang}_name` as keyof typeof item.college] || item.college?.en_name) : (item.institute?.[`${resumeLang}_name` as keyof typeof item.institute] || item.institute?.en_name)} - {item.specialty?.[`${resumeLang}_name` as keyof typeof item.specialty] || item.specialty?.en_name}</p>
                            <p className="text-sm">
                                {item.university?.[`${resumeLang}_name` as keyof typeof item.university] || item.university?.en_name} - {item.city?.[`${resumeLang}_name` as keyof ICountry] || item.city?.en_name} - {item.country?.[`${resumeLang}_name` as keyof ICountry] || item.country?.en_name}
                            </p>
                        </div>
                        <p className='text-xs'>{toArabicNumbers(item.from_year, resumeLang)} - {toArabicNumbers(item.to_year, resumeLang)}</p>
                    </div>
                    <h3 className="text-gray-800">{t(item.edu_type, { lng: resumeLang })}</h3>
                </div>
            ))}
        </div>
    );
};

export const Languages: FC<{ languages?: ILanguage[], accentColor: string }> = ({ languages }) => {
    const { t } = useTranslation("cv");
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';

    return (
        <div className="space-y-3">
            {(Array.isArray(languages) ? languages : []).map((item, i) => (
                <div key={i} className='flex items-center gap-2'>
                    <h3 className="text-gray-800">{t(`${(item.language)}`, { lng: resumeLang })}</h3>
                    <p className="text-xs  mt-1">{t(`${item.proficiency}`, { lng: resumeLang })}</p>
                </div>
            ))}
        </div>
    );
};

export const SkillsList: FC<{ skills?: ISkills[], accentColor?: string }> = ({ skills, accentColor }) => {
    const resumeLang = useSelector((state: RootState) => state.resumeLang.resumeLang) || 'en';
    return (
        <ul className="flex flex-wrap gap-2 text-xs">
            {(Array.isArray(skills) ? skills : []).map((skill, i) => (
                <li key={i} className="bg-gray-100 px-2 py-1 rounded" style={{ color: accentColor }}>{skill?.[`${resumeLang}_Name` as keyof typeof skill] || skill?.en_name}</li>
            ))}
        </ul>
    );
};

export const SectionWrapper: FC<{ children: React.ReactNode, path: string, isEditable: boolean, accentColor: string }> = ({ children, path, isEditable, accentColor }) => {
    const { t } = useTranslation("cv");
    const navigate = useNavigate();

    if (isEditable) {
        return (
            <EditableSection t={t} onEdit={() => navigate(path)} accentColor={accentColor}>
                {children}
            </EditableSection>
        );
    }
    return <>{children}</>;
};
