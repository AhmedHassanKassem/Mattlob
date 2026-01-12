import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { Layout, Edit3, DownloadCloud, ArrowRight } from "lucide-react";
import ScrollAnimation from "../ScrollAnimation/ScrollAnimation";

const CVSteps = () => {
    const { t } = useTranslation();
    const isDark = useSelector((state: RootState) => state.isDark.isDark);
    const lang = useSelector((state: RootState) => state.lang.lang);

    const steps = [
        {
            id: 1,
            title: t("step1_title"),
            desc: t("step1_desc"),
            icon: <Layout className="w-8 h-8" />,
            color: "bg-sky-700",
            shadow: "shadow-sky-700/20",
        },
        {
            id: 2,
            title: t("step2_title"),
            desc: t("step2_desc"),
            icon: <Edit3 className="w-8 h-8" />,
           color: "bg-sky-700",
            shadow: "shadow-sky-700/20",
        },
        {
            id: 3,
            title: t("step3_title"),
            desc: t("step3_desc"),
            icon: <DownloadCloud className="w-8 h-8" />,
           color: "bg-sky-700",
            shadow: "shadow-sky-700/20",
        },
    ];

    return (
        <section className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-900" : "bg-white"}`}>
            <div className="max-w-7xl mx-auto">
                <ScrollAnimation >
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4">{t("cvSteps_title")}</h2>
                    </div>
                </ScrollAnimation>

                <div className="relative flex flex-col md:flex-row items-center md:items-start justify-between gap-8 md:gap-4">
                    {steps.map((step, index) => (
                        <div key={step.id} className="flex-1 w-full flex flex-col items-center">
                            <div className="relative group w-full flex flex-col items-center">
                                {/* Step Icon Container */}
                                <ScrollAnimation animation="scale" delay={index * 200}>
                                    <div
                                        className={`relative w-24 h-24 rounded-3xl bg-gradient-to-br ${step.color} ${step.shadow} flex items-center justify-center text-white mb-6 transform transition-all duration-300 shadow-xl`}
                                    >
                                        <div className="absolute inset-0 rounded-3xl bg-white/10 opacity-0  transition-opacity"></div>
                                        {step.icon}
                                        {/* Step Number Badge */}
                                        <div className={`absolute -top-3 -right-3 w-8 h-8 rounded-full ${isDark ? "bg-gray-800" : "bg-white"} shadow-lg flex items-center justify-center font-bold text-sm ${isDark ? "text-white" : "text-gray-900"}`}>
                                            {index + 1}
                                        </div>
                                    </div>
                                </ScrollAnimation>

                                {/* Text Content */}
                                <ScrollAnimation  delay={index * 200 + 100}>
                                    <div className="text-center px-4">
                                        <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                                        <p className={`text-sm leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                                            {step.desc}
                                        </p>
                                    </div>
                                </ScrollAnimation>

                                {/* Arrow Connector (Desktop) */}
                                {index < steps.length - 1 && (
                                    <div className={`hidden md:block absolute top-12 -right-4  transform translate-x-1/4 -translate-y-1/2 z-0 ${lang === 'ar' ? 'rotate-180 lg:-left-40' : 'lg:-right-40'}`}>
                                        <ScrollAnimation animation="fade" delay={index * 200 + 300}>
                                            <ArrowRight className="w-8 h-8 text-gray-300 animate-pulse" />
                                        </ScrollAnimation>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CVSteps;
