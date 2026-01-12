import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface SlideData {
  title: string;
  subtitle: string;
  primaryButton: {
    text: string;
    link: string;
  };
  secondaryButton: {
    text: string;
    link: string;
  };
  backgroundImage: string;
}

export default function HomeSlider() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const slides: SlideData[] = [
    {
      title: t("hero_slide1_title"),
      subtitle: t("hero_slide1_subtitle"),
      primaryButton: {
        text: t("recruitment_agency"),
        link: "/jobs"
      },
      secondaryButton: {
        text: t("employer"),
        link: "/employer"
      },
      backgroundImage: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1920"
    },
    {
      title: t("hero_slide2_title"),
      subtitle: t("hero_slide2_subtitle"),
      primaryButton: {
        text: t("BuildResume"),
        link: "/build-resume"
      },
      secondaryButton: {
        text: t("ViewTemplates"),
        link: "/templates"
      },
      backgroundImage: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=1920"
    },
    {
      title: t("hero_slide3_title"),
      subtitle: t("hero_slide3_subtitle"),
      primaryButton: {
        text: t("browse_courses"),
        link: "/courses"
      },
      secondaryButton: {
        text: t("signUp"),
        link: "/register"
      },
      backgroundImage: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1920"
    }
  ];

  return (
    <section className="relative w-full h-[600px] md:h-[700px]">
      <Swiper
        dir="ltr"
        modules={[Navigation, Autoplay, Pagination]}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        loop={true}
        className="h-full w-full"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index}>
            <div className="relative w-full h-full">
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${slide.backgroundImage})` }}
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-black/50" />

              {/* Content */}
              <div className="relative h-full flex items-center justify-center px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto text-center text-white">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight">
                    {slide.title}
                  </h1>

                

                  <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                      onClick={() => navigate(slide.primaryButton.link)}
                      className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-medium rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      {slide.primaryButton.text}
                    </button>

                    <button
                      onClick={() => navigate(slide.secondaryButton.link)}
                      className="px-8 py-3 bg-transparent border-2 border-white hover:bg-white hover:text-gray-900 text-white font-medium rounded-full transition-all duration-300 shadow-lg"
                    >
                      {slide.secondaryButton.text}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
