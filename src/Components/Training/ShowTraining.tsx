import { useState, useEffect, useRef, FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
    Play,
    Pause,
} from 'lucide-react';
import { axiosInst } from '../../axios/axios';
import { IRateCourse, ITraining } from '../../Interfaces/interface';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../Redux/store';
import StarRating from '../../Containers/StarRating';
import MattlobSpinner from '../../Containers/MattlobSpinners';
import { getAllTrainingsAction } from '../../Redux/Training/getAllTrainingsAction';
import { BounceLoader } from 'react-spinners';
import Button from '../../Containers/Button';
import { toast } from 'react-toastify';
import Share from '../../Containers/Share';
import { getErrorMessage, logError } from '../../Utils/errors';
declare global {
    interface Window {
        Vimeo: any;
    }
}
interface IPostRev {
    course_id: number,
    rate: number,
    notes: string
}
const ShowTraining = () => {
    const { id } = useParams();
    const user = useSelector((state: RootState) => state.user.localStorageUser)
    const loadingCourses = useSelector((state: RootState) => state.allTrainings.loading)
    const token = useSelector((state: RootState) => state.token.token)
    const { t } = useTranslation()
    const lang = useSelector((state: RootState) => state.lang.lang)
    const [findTraining, setFindTraining] = useState<ITraining>({})
    const iframeRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [revId, setRevId] = useState(0);
    const [loadingVideo, setLoadingVideo] = useState(false);
    const [status, setStatus] = useState<"loading" | "ready" | "notfound">("loading");
    const [count, setCount] = useState<number | undefined>(0);

    const [rateForm, setRateForm] = useState({
        course_id: findTraining.id,
        rate: 0,
        notes: ""
    })
    const [errors, setErrors] = useState<Partial<Record<keyof typeof rateForm, string>>>({});

    const similarCourses = useSelector((state: RootState) => state.allTrainings.allTrainings);
    const dispatch: AppDispatch = useDispatch()
    const getCourse = async () => {
        setLoadingVideo(true)
        try {
            const res = await axiosInst.get(`/api/Courses/GetById?id=${id}`
                , {
                    headers: {
                        'Content-Type': `application/json`,
                        'Authorization': `Bearer ${token}`
                    }
                }
            )
            if (res.status === 200) {
                setFindTraining(res.data.data)
                dispatch(getAllTrainingsAction(token, res.data.data.cat_id))
            } else {
                return (
                    <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-50'>
                        <MattlobSpinner variant='orbit' size='md' color='white' />
                    </div>
                );
            }
        } catch (error) {
            logError('ShowTraining.getCourse', error);
            toast.error(getErrorMessage(error, t("Failed to load the training")));
        } finally {
            setLoadingVideo(false)
        }
    }
    useEffect(() => {
        getCourse()

    }, [token])



    const embedLink = findTraining?.link_path?.replace(
        /https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/,
        "https://player.vimeo.com/video/$1"
    );

    useEffect(() => {
        if (embedLink === undefined || embedLink === null) {
            setStatus("loading");
        } else if (embedLink.trim() === "") {
            setStatus("notfound");
        } else if (embedLink.includes("http")) {
            setStatus("ready");
        } else {
            setStatus("notfound");
        }
    }, [embedLink]);


    useEffect(() => {
        if (!embedLink) return;

        const script = document.createElement("script");
        script.src = "https://player.vimeo.com/api/player.js";
        script.async = true;

        script.onload = () => {
            if (!iframeRef.current) return;

            const player = new window.Vimeo.Player(iframeRef.current);

            // Play الفيديو أوتوماتيك
            player.play().catch((err: any) => {
                // ممكن البراوزر يمنع autoplay بصوت → ممكن تعمل mute
                if (err.name === "PasswordError" || err.name === "PrivacyError") return;
                player.setVolume(0); // mute الفيديو لو autoplay اتمنع
                player.play();
            });

            player.on("play", () => setIsPlaying(true));
            player.on("pause", () => setIsPlaying(false));
            player.on("ended", () => setIsPlaying(false));
        };

        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, [embedLink, id]);

    const handleRevChange = (field: keyof IPostRev, value: any) => {
        setRateForm({
            ...rateForm,
            [field]: value
        })
    }
    const addReview = async (e?: FormEvent<HTMLFormElement>) => {
        e?.preventDefault()
        const isValid = validateForm()
        if (!isValid) return
        setLoadingVideo(true)
        try {

            const res = await axiosInst.post(`/api/Courses/RateCourse`, rateForm, {
                headers: {
                    'Content-Type': `application/json`,
                    'Authorization': `Bearer ${token}`,
                    'Accept-Language': lang
                }
            }
            )
            if (res.status === 200) {
                toast.success(res.data.message.messageTypeName)
                getCourse()

            } else {
                return (
                    <div className='min-h-screen items-center flex justify-center bg-gray-900/90 fixed inset-0 z-50'>
                        <MattlobSpinner variant='orbit' size='md' color='white' />
                    </div>
                );
            }
            setRateForm({
                ...rateForm,
                course_id: findTraining.id,
                rate: 0,
                notes: ""
            })
        } catch (error) {
            logError('ShowTraining.rateCourse', error);
            toast.error(getErrorMessage(error, t("Failed to submit your review")));
        } finally {
            setLoadingVideo(false)
        }
    }
    const getReviewById = () => {
        const findRates: IRateCourse = findTraining.userRates?.find((rev: IRateCourse) => rev.user_id == user.user_id)!
        if (findRates) {
            setRevId(findRates.userRate_id!)
            setRateForm({
                ...rateForm,
                course_id: findTraining.id,
                rate: findRates.rate!,
                notes: findRates.comment!,
            })
        }
    }

    const validateForm = () => {
        const newErrors: Partial<Record<keyof typeof rateForm, string>> = {};
        const requiredFields: (keyof typeof rateForm)[] = [
            "rate",
            "notes"
        ];
        requiredFields.forEach((key) => {
            const value = rateForm[key];
            const isEmpty =
                value === null ||
                value === undefined ||
                value === 0 ||
                (typeof value === "string" && value.trim() === "");

            if (isEmpty) {
                newErrors[key] = t(`Required`);
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }




    const rateCatch = (rating: number, className?: string) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating - fullStars >= 0.5;

        return (
            <div
                dir='ltr'
            >
                {[...Array(5)].map((_, index) => {
                    if (index < fullStars) {
                        return (
                            <i
                                key={index}
                                className={`fa fa-star text-l ${className}`}
                            ></i>
                        );
                    } else if (index === fullStars && hasHalfStar) {
                        return (
                            <i
                                key={index}
                                className={`fa fa-star-half-alt text-l ${className}`}
                            ></i>
                        );
                    } else {
                        return (
                            <i
                                key={index}
                                className={`fa-regular fa-star text-l ${className}`}
                            ></i>
                        );
                    }
                })}
            </div>
        );

    };

    const setCountSpeed = (target?: number) => {
        const speed = 300;
        const intervalTime = 100;

        const interval = setInterval(() => {
            setCount(prev => {
                const next = prev! + speed;
                if (next >= target!) {
                    clearInterval(interval);
                    return target;
                }
                return next;
            });
        }, intervalTime);

        return () => clearInterval(interval);
    };


    useEffect(() => {
        setCountSpeed(3215)
    }, [])



    const viewsText =
        lang === "ar"
            ? `${count!.toLocaleString("ar-EG")} مشاهدة`
            : `${count!.toLocaleString("en-US")} views`;

    return (
        <div className="min-h-screen">

            {loadingVideo ? <div className='fixed inset-0 bg-black/75 flex justify-center text-sm py-25 items-center text-sky-500'>
                <MattlobSpinner color='#0069a8' /> </div> : <div className="max-w-[1800px] mx-auto">
                <div className="grid lg:grid-cols-3 gap-6 p-6">
                    {/* Main Content Area */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Video Player */}
                        <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-300">
                            <div className="relative aspect-video bg-black group">


                                {status !== "loading" && (
                                    <div className="absolute left-0 right-0 flex items-center justify-center min-h-[500px]">
                                        <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    </div>
                                )}

                                {status === "ready" && (
                                    <div className="relative w-full h-full min-h-[500px]">
                                        <iframe
                                            ref={iframeRef}
                                            src={embedLink}
                                            width="100%"
                                            height="100%"
                                            allow="autoplay; fullscreen;"
                                            allowFullScreen
                                            className="w-full h-full"
                                        />
                                    </div>
                                )}

                                {status === "notfound" && (
                                    <div className="text-white text-center flex flex-col items-center justify-center gap-2 min-h-[500px] text-sm">
                                        <img src="/notFoundVid.png" alt="notFoundVid" width={80} />
                                        <div>{t("Video not found")}</div>
                                    </div>
                                )}



                            </div>
                        </div>

                        {/* Video Details Card */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-300 p-6">
                            <div className='flex lg:flex-row flex-col justify-between'>
                                <div className='flex gap-1'>
                                    <h2 className="text-2xl font-bold text-sky-700">{lang === 'en' ? findTraining.en_name : findTraining.ar_name}</h2>
                                </div>
                                <div className='flex gap-1 items-center'>
                                    <div className="text-yellow-600 text-sm rounded-full flex items-center  font-bold">
                                        {findTraining.rate}
                                    </div>
                                    <span> {rateCatch(Number(findTraining.rate), `
                                      text-${findTraining.rate == 5 ? 'sky-700' :
                                            findTraining.rate == 4 ? 'sky-600' :
                                                findTraining.rate == 3 ? 'sky-500' :
                                                    findTraining.rate == 2 ? 'sky-500' :
                                                        'sky-600'
                                        }`)} </span>
                                    <span className='text-xs text-sky-500'>

                                        ({findTraining.userRates?.length! + " " + t("ratings")})</span>
                                    <span className='text-xs text-sky-500'>
                                        ({32 + " " + t("buyers")})</span>
                                </div>
                            </div>
                            <p className="text-gray-600 mt-3">{findTraining.description}</p>

                            <div className='flex lg:flex-row flex-col justify-between lg:gap-0 gap-5 lg:items-center'>
                                <div>

                                    <span className="text-gray-600 mt-3 text-sm flex items-center gap-2">{t("Views")} : <p className='text-lg text-sky-700'>{viewsText}</p></span>
                                    <span className="text-gray-600 text-sm flex items-center gap-2">{t("Author")} : <p className='text-lg text-sky-700'>Mattlob</p></span>
                                    <span className="text-gray-600 text-sm flex items-center gap-2">{t("Uploaded at")} : <p className='text-lg text-sky-700'>01-01-2025</p></span>
                                </div>
                                <div className='flex gap-2 items-center'>
                                    <h3>{t("Share this video")} : </h3>
                                    <Share
                                        url={window.location.origin + window.location.pathname}
                                        title={lang == "en" ? findTraining.en_name : findTraining.ar_name}
                                        text={`${t("Course")}: ${lang == "en" ? findTraining.en_name : findTraining.ar_name}`}
                                    />
                                </div>
                            </div>
                            {/* Review, Rating, Comments */}
                            <div>
                                {/* Rating */}


                                {/* Comments Section */}
                                <div className=" mt-10">
                                    <h3 className="text-lg font-semibold text-sky-700">{t("Viewers opinions")}</h3>

                                    <div className="py-4 border-t border-stone-200">
                                        {findTraining.userRates?.length == 0 ? null :
                                            findTraining.userRates?.map((review: IRateCourse, index: number) => (
                                                <div key={index} className="flex justify-between items-start py-4 border-b border-gray-200">
                                                    <div className="">
                                                        <div className="flex gap-3 items-center text-blue-500 mb-2">
                                                            {/*  */}
                                                            <span> {rateCatch(Number(review.rate), `
                                                              text-${review.rate == 5 ? 'green-700' :
                                                                    review.rate == 4 ? 'sky-600' :
                                                                        review.rate == 3 ? 'yellow-500' :
                                                                            review.rate == 2 ? 'orange-500' :
                                                                                'red-600'
                                                                }`)}</span>
                                                            <div>

                                                                {review.user_id == user.user_id && <div className="flex">
                                                                    <a
                                                                        onClick={getReviewById}
                                                                        className="flex items-center gap-1 cursor-pointer mr-1"
                                                                    >
                                                                        <span className="fa fa-pen text-xs text-sky-400 float-right font-thin"></span>
                                                                        <p className="text-xs hover:underline text-sky-400 mt-0.5">
                                                                            {t('Edit')}
                                                                        </p>
                                                                    </a>

                                                                </div>}

                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between mt-2 text-sm font-bold">
                                                            <div className="flex items-center">
                                                                <div className={`w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-800 ${lang == "en" ? "mr-2" : "ml-2"}`}>
                                                                    {review.name?.charAt(0).toUpperCase()}
                                                                </div>
                                                                <div className="font-normal">
                                                                    <p className="text-md">{review.name}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <p className="text-gray-700 mt-5">{review.comment}</p>
                                                    </div>

                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>

                                {/* Add Comment Input */}
                                <form onSubmit={addReview}>
                                    <div className="flex flex-col gap-2">
                                        <StarRating error={errors.rate ? errors.rate : ""} rating={rateForm.rate} onChange={(e) => handleRevChange("rate", e)} />
                                    </div>
                                    <div className="mt-2">
                                        <textarea
                                            placeholder={t("Add a comment") + "..."}
                                            value={rateForm.notes}
                                            name='comment'
                                            onChange={(e) => handleRevChange("notes", e.target.value)}
                                            className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                        />
                                        {errors.notes && (<p className='text-red-500 text-xs mb-3'>{errors.notes}</p>)}
                                    </div>
                                    <Button
                                        className={`p-2 lg:mb-0 flex rounded  bg-sky-700  duration-800`}
                                        title1={`${revId > 0 ? t("Update") : t("Post")}`}
                                        titleClassname1="w-full text-white text-sm  px-5"
                                        btnType="submit"
                                    />
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar - Course Curriculum */}
                    <div className="lg:col-span-1">
                        <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-gray-300  overflow-hidden sticky top-6">
                            <div className="bg-gradient-to-r from-sky-600 to-sky-600 p-6">
                                <h2 className="text-2xl font-bold text-white mb-2">{t("Similar videos")}</h2>
                            </div>
                            {loadingCourses ? <div className='flex justify-center text-sm py-25 items-center text-sky-500'>
                                <BounceLoader size={40} color='#0069a8' /> </div> : similarCourses.length > 0 ? similarCourses.map((course: ITraining, index: number) => {
                                    return <div key={index} className="border-b border-gray-300 py-2">
                                        <div className={`flex items-center gap-3 px-2 flex-1 `}>
                                            <a
                                                href={findTraining.id === course.id ? undefined : `/courses/${course.id}`}
                                                className={`flex gap-2 hover:bg-sky-100 transition-all duration-300 justify-between items-center w-full p-3 rounded-md ${findTraining.id === course.id ? "bg-sky-100" : ""}`}
                                            >
                                                <div className='flex gap-2 items-center'>
                                                    <img
                                                        src={course.image ? `${axiosInst.defaults.baseURL}${course.image}` : "./No_Image_Available.jpg"}
                                                        onError={(e) => {
                                                            e.currentTarget.onerror = null;
                                                            e.currentTarget.src = "/No_Image_Available.jpg";
                                                        }} alt={course.en_name}
                                                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                        width={100}
                                                    />
                                                    <div>
                                                        <h3 className="text-gray-500 font-semibold">{lang === 'en' ? course.en_name : course.ar_name}</h3>
                                                    </div>
                                                </div>
                                                <div>
                                                    {findTraining.id === course.id ? (
                                                        isPlaying ? (
                                                            <div className="flex items-center justify-center space-x-0.5 px-2">
                                                                {[...Array(3)].map((_, i) => (
                                                                    <div
                                                                        key={i}
                                                                        className="w-0.5 bg-sky-700 rounded-full"
                                                                        style={{
                                                                            animation: `wave 1.3s ease-in-out infinite`,
                                                                            animationDelay: `${i * 0.2}s`,
                                                                            height: '8px',
                                                                        }}
                                                                    />
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <Pause color="#0084d1" />
                                                        )
                                                    ) : (
                                                        <Play color="#0084d1" />
                                                    )}
                                                </div>
                                            </a>
                                        </div>
                                    </div>
                                }) : <div className='flex justify-center text-sm py-25 items-center text-sky-500'>{t("No similar videos found")}</div>}
                        </div>
                    </div>
                </div>
            </div>
            }
        </div>

    );
};

export default ShowTraining;
