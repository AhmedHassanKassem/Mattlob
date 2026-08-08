import { useEffect, useState } from 'react';
import { Search, DollarSign, ArrowRight, Play, ArrowLeft, Star } from 'lucide-react';
import { axiosInst } from '../../axios/axios';
import { ITraining, ITrainingCategories } from '../../Interfaces/interface';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../Redux/store';
import { getAllTrainingsAction } from '../../Redux/Training/getAllTrainingsAction';
import MattlobSpinner from '../../Containers/MattlobSpinners';
import { logError } from '../../Utils/errors';

const CoursesPage = () => {


  const [filtered, setFiltered] = useState([]);
  const [cats, setCats] = useState([]);
  const loaingCourses = useSelector((state: RootState) => state.allTrainings.loading)
  const lang = useSelector((state: RootState) => state.lang.lang)
  const courses = useSelector((state: RootState) => state.allTrainings.allTrainings)
  const token = useSelector((state: RootState) => state.token.token)
  const dispatch: AppDispatch = useDispatch()
  const { t } = useTranslation()
  const [selectedCategory, setSelectedCategory] = useState(0);

  useEffect(() => {
    dispatch(getAllTrainingsAction(token, 0))
    getAllCats()
  }, [dispatch, token])
  useEffect(() => {
    if (courses.length > 0) {
      setFiltered(courses)
    }
  }, [courses])




  const handleSearch = (query: string) => {
    if (query.length > 0) {
      const filteredData = courses.filter((course: ITraining) =>
      (course.en_name?.toLowerCase().includes(query.toLowerCase()) ||
        course.ar_name?.toLowerCase().includes(query.toLowerCase()) ||
        course.description?.toLowerCase().includes(query.toLowerCase()))
      );
      setFiltered(filteredData);
    } else {
      setFiltered(courses); // اعرض النسخة الأصلية
    }
  };
  const getAllCats = async () => {
    try {
      const res = await axiosInst.get("/api/Courses/GetAllCat", {
        headers: {
          'Content-Type': `application/json`,
          'Authorization': `Bearer ${token}`,
        }
      })
      if (res.status === 200) {
        setCats(res.data.data)
      }
    } catch (error) {
      logError('Training.getAllCats', error);
      setCats([])
    }
  }
  const getCourseByCatId = async (catId: number) => {
    try {
      setSelectedCategory(catId)
      const findCourses = courses.filter((course: ITraining) => course.cat_id == catId)
      if (findCourses.length > 0) {
        setFiltered(findCourses)
      } else {
        setFiltered([])
      }
    } catch (error) {
      logError('Training.getCourseByCatId', error);
      setFiltered([])
    }
  }




  useEffect(() => {
    const trys = async () => {
     const res = await axiosInst.get("/api/Profile/ProfileUser", {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': `application/json`
        }
      })

      console.log(res);
      
    }
    trys()
  }, [])
  
  return (
    <div className="min-h-screen">
      {/* Loading Overlay */}

      <div className="bg-sky/10 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <h1 className="text-4xl font-bold text-sky-700 mb-2">{t("courses")}</h1>
          <p className="text-gray-500">{t("Explore our collection of premium courses taught by Mattlob")}</p>
        </div>
      </div><div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filter Bar */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/4 transform  text-sky-500" size={20} />
              <input
                type="text"
                name='search'
                placeholder={t("Search")}

                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3  border border-gray-200 rounded-xl placeholder-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-500" />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap  gap-2 overflow-x-auto mb-5">
          <button

            onClick={() => { setFiltered(courses), setSelectedCategory(0) }}
            className={`px-3 py-2 rounded-xl font-medium transition-all ${selectedCategory === 0
                ? 'bg-sky-600 text-white'
                : 'bg-white/10 text-sky-500 hover:bg-white/20'
              }`}
          >
            {"All"}
          </button>
          {cats.map((cat: ITrainingCategories, index: number) => (
            <button
              key={index}
              onClick={() => getCourseByCatId(cat.id!)}
              className={`px-3 py-2 rounded-xl font-medium transition-all ${selectedCategory === cat.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-white/10 text-sky-500 hover:bg-white/20'
                }`}
            >
              {lang === 'en' ? cat.en_name!.charAt(0).toUpperCase() + cat.en_name!.slice(1) : cat.ar_name}
            </button>
          ))}
        </div>
        {/* Courses Grid */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course: ITraining, index: number) => (
            <div
              key={index}
              className="group bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-black/10  transition-all duration-300 hover:shadow-xl hover:shadow-sky-500/20"
            >
              <div className="relative h-50 overflow-hidden">
                <img
                  src={course.image && course.image.length > 0
                    ? `${axiosInst.defaults.baseURL}${course.image}`
                    : "./No_Image_Available.jpg"}
                  onError={(e) => { e.currentTarget.src = "./No_Image_Available.jpg"; }}
                  alt={course.en_name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="w-16 h-16 bg-sky-600 rounded-full flex items-center justify-center shadow-lg">
                    <Play className="ml-1" size={24} fill="white" stroke="0" />
                  </div>
                </div>
              </div>
              {course.rate! > 0 && <div className="absolute top-4 right-4 bg-yellow-500 text-black px-2 py-1 rounded-full flex items-center gap-1 font-bold text-sm">
                <Star size={14} fill="black" stroke='0' />
                {course.rate}
              </div>}
              <div className="p-6">
                <h3 className="text-xl font-bold black mb-2 transition-colors">{lang === 'en' ? course.en_name : course.ar_name}</h3>
                <p className="text-sky-500 text-sm mb-4 line-clamp-2">{course.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign size={20} className="text-green-400" />
                    <span className="text-2xl font-bold text-sky-900">{course.price}</span>
                  </div>
                  <Link
                    to={`/courses/${course.id}`}
                    className="px-5 py-2.5 bg-sky-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-sky-500/50 transition-all flex items-center gap-2 group"
                  >
                    {t("View Course")}
                    {lang === "en" ? (
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    ) : (
                      <ArrowLeft size={16} className="group-hover:translate-x-1 transition-transform" />
                    )}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loaingCourses ? <div className='min-h-screen items-center flex justify-center bg-gray-900/75 fixed inset-0 z-50'>
          <MattlobSpinner variant='orbit' size='md' color='white' />
        </div> : filtered.length == 0 && <div className="text-center py-20">
          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="text-sky-500" size={32} />
          </div>
          <h3 className="text-2xl font-bold black mb-2">{t("No courses found")}</h3>
          <p className="text-sky-300">{t("Try adjusting your search or filters")}</p>
        </div>

        }



      </div>


    </div>
  );

};

export default CoursesPage;