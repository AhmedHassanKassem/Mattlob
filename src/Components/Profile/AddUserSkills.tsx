import { FC, useState, useEffect, useRef } from "react";
import { IProfileLang, ISkills } from "../../Interfaces/interface";
import Select from "../../Containers/Select";
import Button from "../../Containers/Button";
import { Edit, Globe, Trash2 } from "lucide-react";
import { axiosInst } from "../../axios/axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../Redux/store";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { getUserProfileAction } from "../../Redux/GetUserProfile/getUserProfileAction";
import { X, Search, Plus, Loader2 } from "lucide-react";
import { ClipLoader } from "react-spinners";
import Input from "../../Containers/Input";
import { EditProps } from "./AddUserEdu";


const AddUserSkills: FC<EditProps> = ({ token, skills, languages }) => {
    const { t } = useTranslation();
    const dispatch: AppDispatch = useDispatch();
    const isDark = useSelector((state: RootState) => state.isDark.isDark);
    const lang = useSelector((state: RootState) => state.lang.lang);
    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState<ISkills[]>([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [deletingSkillId, setDeletingSkillId] = useState<number | null>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);


    // Languages State
    const [langForm, setLangForm] = useState({
        id: 0,
        lang_id: 0,
        proficiency_id: 0
    });
    const [loadingLang, setLoadingLang] = useState(false);

    const availableLanguages = [
        { id: 1, label: t("English") },
        { id: 2, label: t("Arabic") },
        { id: 3, label: t("French") },
        { id: 4, label: t("Chinese") },
        { id: 5, label: t("Japanese") },
        { id: 6, label: t("German") },
    ];

    const proficiencyLevels = [
        { id: 1, label: t("A1 – Beginner") },
        { id: 2, label: t("A2 – Elementary – Pre-Intermediate") },
        { id: 3, label: t("B1 – Intermediate") },
        { id: 4, label: t("B2 – Upper Intermediate") },
        { id: 5, label: t("C1 – Advanced") },
        { id: 6, label: t("C2 – Proficient – Mastery") },
    ];

    const getProficiencyStars = (profId: number) => {
        if (profId === 1) return '★☆☆☆☆';
        if (profId === 2) return '★★☆☆☆';
        if (profId === 3) return '★★★☆☆';
        if (profId === 4) return '★★★★☆';
        if (profId === 5) return '★★★★★';
        if (profId === 6) return '★★★★★';
        return '☆☆☆☆☆';
    };

    const handleLangSubmit = async () => {
        if (langForm.lang_id === 0 || langForm.proficiency_id === 0) {
            toast.error(t("Please select language and proficiency"));
            return;
        }

        setLoadingLang(true);
        try {
            let res;
            if (langForm.id > 0) {
                // Edit
                const payload = {
                    id: langForm.id,
                    lang_id: langForm.lang_id,
                    proficiency_id: langForm.proficiency_id
                }
                res = await axiosInst.post("/api/Profile/EditLang", payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) toast.success(t("Language updated successfully"));

            } else {
                // Create
                const payload = {
                    id: 0,
                    lang_id: langForm.lang_id,
                    proficiency_id: langForm.proficiency_id
                }
                res = await axiosInst.post("/api/Profile/CreateLang", payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 200) toast.success(t("Language added successfully"));
            }

            if (res?.status === 200) {
                dispatch(getUserProfileAction(token!));
                setLangForm({ id: 0, lang_id: 0, proficiency_id: 0 });
            }

        } catch (error) {
            console.error("Error saving language:", error);
            toast.error(t("Failed to save language"));
        } finally {
            setLoadingLang(false);
        }
    };

    const handleDeleteLang = async (id: number) => {
        try {
            const res = await axiosInst.delete(`/api/Profile/DeleteLang?id=${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 200) {
                toast.success(t("Language deleted successfully"));
                dispatch(getUserProfileAction(token!));
            }
        } catch (error) {
            console.error("Error deleting language:", error);
            toast.error(t("Failed to delete language"));
        }
    };

    const handleEditLang = (langItem: any) => {
        setLangForm({
            id: langItem.id,
            lang_id: langItem.lang_id || 0,
            proficiency_id: langItem.proficiency || 0
        });
    };



    const getName = (obj: any, lang: string) => {
        return obj?.[`${lang}_name`] || obj?.en_name || obj?.ar_name || "";
    };

    const getSuggestions = async (search: string) => {
        if (!search || search.length < 2) {
            setSuggestions([]);
            return;
        }
        setLoadingSuggestions(true);
        try {
            const res = await axiosInst.post(`api/_Skills/SearchSkills`, { name: search }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuggestions(res.data.data || []);
        } catch (error) {
            console.error("Error fetching skill suggestions:", error);
        } finally {
            setLoadingSuggestions(false);
        }
    };

    useEffect(() => {
        dispatch(getUserProfileAction(token!))

        const timer = setTimeout(() => {
            getSuggestions(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, dispatch]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setSuggestions([]);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAddSkill = async (skill: ISkills) => {
        const isDuplicate = skills?.some((s: ISkills) => s.id === skill.id || getName(s, lang!) === getName(skill, lang!));
        if (isDuplicate) {
            toast.error(t("Skill already added"));
            setSearchTerm("");
            setSuggestions([]);
            return;
        }

        try {
            const res = await axiosInst.post("/api/Profile/CreateSkill", [{ skill_id: skill.id }], {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 200) {
                toast.success(t("Skill added successfully"));
                setSearchTerm("");
                setSuggestions([]);
                dispatch(getUserProfileAction(token!));
            }
        } catch (error) {
            console.error("Error adding skill:", error);
            toast.error(t("Failed to add skill"));
        } finally {
            console.log(skills);


        }
    };

    const handleDeleteSkill = async (skillId: number) => {
        setDeletingSkillId(skillId);
        try {
            const res = await axiosInst.delete(`/api/Profile/DeleteSkill?id=${skillId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 200) {
                toast.success(t("Skill deleted successfully"));
                dispatch(getUserProfileAction(token!));
            }
        } catch (error) {
            console.error("Error deleting skill:", error);
            toast.error(t("Failed to delete skill"));
        } finally {
            setDeletingSkillId(null);
            console.log(skills);

        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="max-w-2xl">


                <div className="relative group" ref={dropdownRef}>
                    <div className="relative">
                        <div className={`absolute px-3 py-4 transition-colors duration-300 ${isDark ? "text-gray-500 group-focus-within:text-sky-400" : "text-gray-400 group-focus-within:text-sky-600"}`}>
                            <Search size={20} />
                        </div>
                        <Input
                            className={`w-full px-10 py-3 rounded-2xl border transition-all duration-300 outline-none ${isDark
                                ? "bg-gray-800/50 border-gray-700 text-white focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10"
                                : "bg-white border-gray-200 text-gray-900 focus:border-sky-600 focus:ring-4 focus:ring-sky-600/10 shadow-sm"
                                }`}
                            placeholderType={t("Search for a skill...")}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            type="text"
                        />
                        {loadingSuggestions && (
                            <div className={`absolute ${lang === 'ar' ? "left-4" : "right-4"} top-4`}>
                                <ClipLoader size={18} color={isDark ? "#38bdf8" : "#0284c7"} />
                            </div>
                        )}
                    </div>

                    {suggestions.length > 0 && (
                        <div className={`absolute z-50 w-full mt-2 overflow-hidden rounded-2xl border shadow-2xl animate-in zoom-in-95 duration-200 ${isDark ? "bg-gray-800 border-gray-700 shadow-slate-950" : "bg-white border-gray-100 shadow-slate-200"
                            }`}>
                            <div className="max-h-64 overflow-y-auto hide-scrollbar">
                                {suggestions.map((skill) => (
                                    <button
                                        type="button"
                                        key={skill.id}
                                        onClick={() => handleAddSkill(skill)}
                                        className={`w-full px-6 py-4 flex items-center justify-between text-left transition-all duration-200 ${isDark ? "hover:bg-gray-700/50 text-gray-200" : "hover:bg-blue-50 text-gray-700"
                                            }`}
                                    >
                                        <span className="font-medium">{getName(skill, lang!)}</span>
                                        <Plus size={18} className="text-sky-500" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-4">


                {skills?.length! > 0 ? (
                    <div className="flex flex-wrap gap-3">
                        {skills?.map((skill: ISkills) => (
                            <div
                                key={skill.id}
                                className={`flex items-center justify-center gap-2 px-2 py-2 rounded-xl border group transition-all duration-300 ${isDark
                                    ? "bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 text-slate-200 hover:border-sky-500/50 shadow-lg shadow-slate-900/50"
                                    : "bg-white border-slate-200 text-slate-700 hover:border-sky-200 hover:shadow-md hover:shadow-sky-100 shadow-sm"
                                    }`}
                            >
                                <span className="p-1 text-sm tracking-wide">
                                    {getName(skill, lang!)}
                                </span>
                                <button
                                    disabled={deletingSkillId === skill.id}
                                    onClick={() => skill.id && handleDeleteSkill(skill.id)}
                                    className={`p-1 rounded-lg transition-all duration-200 ${isDark
                                        ? "hover:bg-red-500/10 text-slate-500 hover:text-red-400"
                                        : "hover:bg-red-50 text-slate-400 hover:text-red-500"
                                        }`}
                                >
                                    {deletingSkillId === skill.id ? (
                                        <Loader2 size={14} className="animate-spin" />
                                    ) : (
                                        <X size={14} />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-5">{t("No skills added yet!")}</div>
                )}
            </div>

            {/* Languages Section */}
            <div className="pt-10  border-gray-200 dark:border-gray-700">
                <h2 className={`text-2xl font-bold mb-6 ${isDark ? "text-white" : "text-gray-800"}`}>
                    {t("Languages")}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mb-8">
                    <div className="md:col-span-5 col-span-12">
                        <Select
                            label={t("Select language")}
                            value={langForm.lang_id}
                            onChange={(e) => setLangForm({ ...langForm, lang_id: Number(e.target.value) })}
                            oneValue={
                                <>
                                    {availableLanguages.map(l => (
                                        <option key={l.id} value={l.id}>{l.label}</option>
                                    ))}
                                </>
                            }
                            className={`w-full border rounded-xl px-3 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200"}`}
                        />
                    </div>
                    <div className="md:col-span-4 col-span-12">
                        <Select
                            label={t("Language proficiency")}
                            value={langForm.proficiency_id}
                            onChange={(e) => setLangForm({ ...langForm, proficiency_id: Number(e.target.value) })}
                            oneValue={
                                <>
                                    {proficiencyLevels.map(p => (
                                        <option key={p.id} value={p.id}>{p.label}</option>
                                    ))}
                                </>
                            }
                            className={`w-full border rounded-xl px-3 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 ${isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-200"}`}
                        />
                    </div>
                    <div className="md:col-span-3 col-span-12 flex items-end">
                        <Button
                            onClick={handleLangSubmit}
                            disabled={loadingLang}
                            className={`w-full py-3 rounded-xl transition-all duration-300 transform active:scale-95 shadow-lg ${isDark ? "bg-sky-500 text-white" : "bg-sky-600 text-white"}`}
                            buttonContent={
                                <div className="flex justify-center items-center gap-2">
                                    {loadingLang ? <ClipLoader size={20} color="#fff" /> : (langForm.id > 0 ? <Edit size={18} /> : <Plus size={18} />)}
                                    <span className="font-bold">{langForm.id > 0 ? t("Update") : t("Add")}</span>
                                </div>
                            }
                        />
                    </div>
                </div>

                {/* Languages List */}
                {languages && languages.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {languages.map((item: IProfileLang) => (
                            <div key={item.id} className={`relative p-5 rounded-2xl border transition-all duration-300 group hover:shadow-lg ${isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-100"}`}>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                                            <Globe size={20} />
                                        </div>
                                        <div>
                                            <h3 className={`font-bold text-lg ${isDark ? "text-white" : "text-gray-800"}`}>
                                                {lang === 'ar' ? item.ar_name : item.en_name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-amber-400 text-sm tracking-widest">
                                                    {getProficiencyStars(item?.proficiency_id! || 0)}
                                                </span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"}`}>
                                                    {lang === 'ar' ? item.proficiency_ar_name : item.proficiency_en_name}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300">
                                        <button
                                            onClick={() => handleEditLang(item)}
                                            className={`p-2 rounded-lg transition-colors ${isDark ? "hover:bg-gray-700 text-gray-400 hover:text-white" : "hover:bg-gray-100 text-gray-500 hover:text-sky-600"}`}
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button
                                            onClick={() => item.id && handleDeleteLang(item.id)}
                                            className={`p-2 rounded-lg transition-colors ${isDark ? "hover:bg-red-900/30 text-gray-400 hover:text-red-400" : "hover:bg-red-50 text-gray-500 hover:text-red-500"}`}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div >
    );
};

export default AddUserSkills;
