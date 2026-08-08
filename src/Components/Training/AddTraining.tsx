import { FormEvent, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { IAddTraining, ITraining, ITrainingCategories } from "../../Interfaces/interface"
import { useDispatch, useSelector } from "react-redux"
import { AppDispatch, RootState } from "../../Redux/store"
import DeleteModal from "../../Containers/DeleteModal"
import Input from "../../Containers/Input"
import { ChevronLeft, ChevronRight, PenSquare, Plus, Trash2, TrashIcon, Upload } from "lucide-react"
import { axiosInst } from "../../axios/axios"
import { toast } from "react-toastify"
import { getTrainingsAction } from "../../Redux/Training/trainingAction"
import { Link } from "react-router-dom"
import { BounceLoader } from "react-spinners"
import Select from "../../Containers/Select"
import { getErrorMessage, logError } from "../../Utils/errors"

const AddTraining = () => {
    const { t } = useTranslation()
    const [cats, setCats] = useState([])
    const trainings = useSelector((state: RootState) => state.trainings.trainings)
    const trainingLoading = useSelector((state: RootState) => state.trainings.loading)
    const pageSize = 10;
    const totalPages = useSelector((state: RootState) => state.pageCount.totalPages)
    const lang = useSelector((state: RootState) => state.lang.lang)
    const [pageNumbers, setPageNumbers] = useState<any>([]);
    const token = useSelector((state: RootState) => state.token.token)
    const [pageNum, setPageNum] = useState(1)
    const [deleteModal, setDeleteModal] = useState(false)
    const [trainingId, setTrainingId] = useState(0)
    const [imageId, setImageId] = useState(0)
    const [dragActive, setDragActive] = useState(false);
    const [fileName, setFileName] = useState("");
    const [imgUrl, setImgUrl] = useState("");
    const dispatch: AppDispatch = useDispatch()
    const [trainingForm, setTrainingForm] = useState<IAddTraining>({
        cat_id: 0,
        ar_name: "",
        en_name: "",
        ar_description: "",
        description: "",
        link_path: "",
        price: 0,
        courseImage: {
            title: "",
            description: "",
            base64Image: "",
            fileExtension: ""
        }
    })
    const [errors, setErrors] = useState<Partial<Record<keyof typeof trainingForm, string>>>({});
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    const handleThumbnailChange = (e?: any) => {
        try {
            const file = e?.target.files?.[0];
            if (!file) return;

            const maxSizeInMB = 2;
            const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

            if (file.size > maxSizeInBytes) {
                alert(`Image is too large. Max size is ${formatFileSize(maxSizeInBytes)}, but your file is ${formatFileSize(file.size)}`);
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const extension = file.name.split('.').pop();
                setFileName(file.name);
                const base64Full = reader.result?.toString() || "";
                const base64Only = base64Full.split(",")[1];
                setImageId(0)
                setTrainingForm(prev => ({
                    ...prev,
                    courseImage: {
                        title: file.name,
                        description: file.type,
                        base64Image: base64Only,
                        fileExtension: extension ? `.${extension}` : ""
                    }
                }));
            };


            reader.readAsDataURL(file);
            toast.success(t("Image uploaded successfully"))
        } catch (error) {
            logError('AddTraining.uploadImage', error);
            toast.error(getErrorMessage(error, t("Failed to upload the image")));
        }

    };

    const handleDrag = (e?: any) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e?: any) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.readAsDataURL(file);
            }
        }
    };

    const removeThumbnail = () => {
        setFileName(null!)
        setImageId(0)
        setTrainingForm(prev => ({
            ...prev,
            courseImage: {
                title: "",
                description: "",
                base64Image: "",
                fileExtension: ""
            }
        }));
        toast.error("Error removing image")
    };

    const handleChange = (field: keyof IAddTraining, value: any) => {
        setTrainingForm({
            ...trainingForm,
            [field]: value
        })

    }
    const validateForm = () => {
        const newErrors: Partial<Record<keyof typeof trainingForm, string>> = {};
        const requiredFields: (keyof typeof trainingForm)[] = [
            "ar_name",
            "en_name",
            "cat_id",
            "link_path",
            "price",
            "description",
            "ar_description",
            "courseImage"
        ];

        // ✅ تحقق من الحقول المطلوبة
        requiredFields.forEach((key) => {
            const value = trainingForm[key];
            const isEmpty =
                value === null ||
                value === undefined ||
                value === 0 ||
                (typeof value === "string" && value.trim() === "");

            if (isEmpty) {
                newErrors[key] = t(`Required`);
            }
            if (key === "courseImage" && imageId === 0) {
                const img = trainingForm.courseImage;

                const isImageEmpty =
                    !img ||
                    !img.base64Image ||
                    img.base64Image.trim() === "";

                if (isImageEmpty) {
                    newErrors[key] = t("Required");
                }
            }
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const submit = async (e?: FormEvent<HTMLFormElement>) => {
        e?.preventDefault()
        const isValid = validateForm()
        if (!isValid) {
            return
        }
        try {

            if (trainingId > 0) {
                const updatedForm = {
                    ...trainingForm,
                    id: trainingId
                }
                const res = await axiosInst.put(`/api/Courses/Edit?image_id=${imageId}`, updatedForm,
                    {
                        headers: {
                            'Content-Type': `application/json`,
                            'Authorization': `Bearer ${token}`,
                            'Accept-Language': lang
                        }
                    }
                )
                if (res.status === 200) {

                    toast.success(res.data.message.messageTypeName);

                }
            } else {
                const res = await axiosInst.post('/api/Courses/Create', trainingForm,
                    {
                        headers: {
                            'Content-Type': `application/json`,
                            'Authorization': `Bearer ${token}`,
                            'Accept-Language': lang
                        }
                    }

                )
                if (res.status === 200) {
                    toast.success(t("Added successfully"))
                }
            }


            setTrainingForm({
                cat_id: 0,
                ar_name: "",
                en_name: "",
                ar_description: "",
                description: "",
                link_path: "",
                price: 0,
                courseImage: {
                    title: "",
                    description: "",
                    base64Image: "",
                    fileExtension: ""
                }
            })
            setImgUrl(null!)
            setFileName(null!)
            setTrainingId(0)
            setImageId(0)
            dispatch(getTrainingsAction(pageNum, pageSize))
        } catch (error) {
            logError('AddTraining.submitTraining', error);
            toast.error(getErrorMessage(error, t("Failed to save the training")));
        }
    }
    const range = (start: number, end: number): number[] => {
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    };
    const getPageNumbers = (
        pageNum: number,
        totalPages: number
    ): (number | string)[] => {
        let nums: (number | string)[] = [];

        if (totalPages <= 5) {
            nums = Array.from({ length: totalPages }, (_, index) => index + 1);
        } else {
            nums.push(1);

            if (pageNum > 3) {
                nums.push("...");
            }

            if (pageNum >= totalPages - 2) {
                nums.push(...range(Math.max(totalPages - 3, 2), totalPages - 1));
            } else {
                nums.push(
                    ...range(
                        Math.max(pageNum - 1, 2),
                        Math.min(pageNum + 1, totalPages - 1)
                    )
                );
            }

            if (pageNum < totalPages - 2) {
                nums.push("...");
            }

            nums.push(totalPages);
        }

        return nums;
    };
    useEffect(() => {
        const updatedPageNumbers = getPageNumbers(pageNum!, totalPages);
        setPageNumbers(updatedPageNumbers);
    }, [pageNum, totalPages]);
    const getTrainingById = (trainingId: number) => {

        setTrainingId(trainingId!)
        const findTrain: ITraining = trainings.find((training: ITraining) => training.id === trainingId)
        console.log(findTrain);

        if (findTrain) {
            const fileNameFromUrl = findTrain.image?.split("/").pop() || "image";

            setFileName(fileNameFromUrl);
            setImgUrl(findTrain.image!); // للعرض في preview
            setImageId(findTrain.image_id!)
            // تعبيئة الفورم بالشكل الصحيح
            setTrainingForm({
                ...trainingForm,
                cat_id: Number(findTrain.cat_id),
                ar_name: findTrain.ar_name,
                en_name: findTrain.en_name,
                description: findTrain.description,
                ar_description: findTrain.ar_description,
                price: findTrain.price,
                link_path: findTrain.link_path,
            });
        }

    }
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
            logError('AddTraining.getAllCats', error);
            setCats([])
            toast.error(getErrorMessage(error, t("Failed to load categories")));
        }
    }
    useEffect(() => {
        dispatch(getTrainingsAction(pageNum, pageSize))
        getAllCats()
    }, [dispatch])
    const deleteTraining = async () => {
        const res = await axiosInst.delete(`/api/Courses/Delete?id=${trainingId}`
            , {
                headers: {
                    'Content-Type': `application/json`,
                    'Authorization': `Bearer ${token}`
                }
            }

        )
        if (res.status === 200) {
            toast.success(t("Deleted successfully"))
            setTrainingId(0)
            dispatch(getTrainingsAction(pageNum, pageSize))
            setDeleteModal(!deleteModal)
        }
    }
    return (
        <div className="p-6 grid grid-cols-12">
            <h1 className="col-span-12 mb-5 font-bold text-2xl text-sky-700">
                {t("Add Courses")}
            </h1>
            {deleteModal && (
                <DeleteModal isOpen={deleteModal} name={t("course") + " " + trainings.find(
                    (training: ITraining) => training.id === trainingId
                )?.en_name} onCancel={() => setDeleteModal(!deleteModal)} onConfirm={deleteTraining} />
            )}


            <form onSubmit={submit} className="col-span-12 grid grid-cols-12">
                <div className="lg:col-span-4 col-span-12 p-3">
                    <Input
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        label={t("Arabic name")}
                        labelClass="text-sky-900"
                        onChange={(e) => handleChange("ar_name", e.target.value)}
                        errorMessage={errors.ar_name}
                        value={trainingForm.ar_name}
                    />
                </div>
                <div className="lg:col-span-4 col-span-12 p-3">
                    <Input
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        label={t("English name")}
                        labelClass="text-sky-900"
                        onChange={(e) => handleChange("en_name", e.target.value)}
                        errorMessage={errors.en_name}
                        value={trainingForm.en_name}
                    />
                </div>
                <div className="lg:col-span-4 col-span-12 p-3">
                    <Input
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        label={t("Price")}
                        labelClass="text-sky-900"
                        onChange={(e) => {
                            if (/^\d*$/.test(e.target.value)) {
                                handleChange("price", e.target.value)
                            } else {
                                setErrors({
                                    ...errors,
                                    price: t("Price must be a number")
                                })
                            }
                        }}
                        errorMessage={errors.price}
                        value={trainingForm.price}
                    />
                </div>
                <div className="lg:col-span-6 col-span-12 p-3">
                    <Input
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        label={t("Link")}
                        labelClass="text-sky-900"
                        onChange={(e) => handleChange("link_path", e.target.value)}
                        errorMessage={errors.link_path}
                        value={trainingForm.link_path}
                    />
                </div>
                <div className="lg:col-span-6 col-span-12 p-3">
                    <Select
                        label={t("category")}
                        labelClassname="text-sky-900"
                        onChange={(e) => handleChange("cat_id", e.target.value)}
                        errorMessage={errors.cat_id}
                        value={trainingForm?.cat_id}
                        oneValue={
                            <>
                                {cats.map((cat: ITrainingCategories, index: number) => {
                                    return <option key={index} value={cat.id}>{lang === 'en' ? cat.en_name : cat.ar_name}</option>;
                                })}
                            </>
                        }
                        className={`w-full border border-gray-300  rounded-md px-2 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500`}
                    />
                </div>
                <div className="col-span-6 p-3">
                    <label htmlFor="desc" className={`text-sky-900 font-medium mb-1`}>{t("English Description")}</label>
                    <textarea
                        id="desc"
                        rows={4}
                        value={trainingForm.description || ""}
                        onChange={(e) => handleChange('description', e.target.value)}
                        className={`w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none transition`} />
                    {errors.description && (
                        <p className="text-sm text-red-600">{errors.description}</p>
                    )}
                </div>
                <div className="col-span-6 p-3">
                    <label htmlFor="desc" className={`text-sky-900 font-medium mb-1`}>{t("Arabic Description")}</label>
                    <textarea
                        id="desc"
                        rows={4}
                        value={trainingForm.ar_description || ""}
                        onChange={(e) => handleChange('ar_description', e.target.value)}
                        className={`w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none transition`} />
                    {errors.ar_description && (
                        <p className="text-sm text-red-600">{errors.ar_description}</p>
                    )}
                </div>
                <div className="col-span-6 p-3">
                    <div>
                        <label className="text-sky-900 mb-3">
                            {t("Course thumbnail")}
                        </label>


                        <div
                            className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${dragActive
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                                } ${errors.courseImage ? 'border-red-300 bg-red-50' : ''}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleThumbnailChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                id="thumbnail-upload"
                            />
                            <div className="flex flex-col items-center justify-center text-center">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                                    <Upload className="w-8 h-8 text-blue-600" />
                                </div>
                                <p className="text-lg font-medium text-gray-700 mb-2">
                                    {t("Drop your image here, or")} <span className="text-blue-600">{t("browse")}</span>
                                </p><p className="text-sm text-gray-500">
                                    {t("Supports")}: JPG, PNG, GIF (Max 5MB)
                                </p>
                            </div>
                        </div>





                    </div>
                    {errors.courseImage && (
                        <p className="mt-2 text-sm text-red-600">{errors.courseImage}</p>
                    )}
                </div>
                <div className="col-span-6">
                    <div className="flex min-h-full items-center justify-center">
                        {fileName && (
                            <div className="rounded-lg w-full overflow-hidden group">
                                {/* اسم الملف */}


                                {/* زر إزالة */}
                                <div>      {imageId > 0 && imgUrl && <div className="relative rounded-xl overflow-hidden group">
                                    <div className="w-full flex justify-center  overflow-hidden rounded-lg ">
                                        <img src={`${axiosInst.defaults.baseURL}${imgUrl}`} alt="courseImg" width={100} />
                                    </div>

                                </div>}
                                    <div className="flex items-center justify-center gap-2">
                                        <h3 className="text-center py-2 text-xl">{fileName}</h3>
                                        <button
                                            type="button"
                                            onClick={removeThumbnail}
                                            className=" transition-opacity bg-red-500 text-white p-2 hover:scale-105 rounded-full hover:bg-red-600"
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>


                                </div>

                            </div>
                        )}
                    </div>
                </div>

                <div className="col-span-12">
                    <div className="flex justify-end gap-4">
                        <button
                            type="submit"
                            className="py-3 bg-gradient-to-r from-blue-600 to-sky-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all"
                        >
                            <div className="flex gap-1 px-10 items-center">
                                <Plus size={18} /> {trainingId === 0 ? t("Add") : t("Update")}
                            </div>
                        </button>
                    </div>

                </div>
            </form>

            <div className="col-span-12 py-5">
                <div className="bg-white text-sm rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-center border-collapse">
                        {/* Table Head */}
                        <thead className="bg-sky-800 text-gray-700 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 font-medium text-white">{t("Name")}</th>
                                <th className="px-6 py-3 font-medium text-white">{t("Course thumbnail")}</th>
                                <th className="px-6 py-3 font-medium text-white">{t("Link")}</th>
                                <th className="px-6 py-3 font-medium text-white">{t("Price")}</th>
                                <th className="px-6 py-3 font-medium text-white">{t("Description")}</th>
                                <th className="px-6 py-3 font-medium text-white">{t("Actions")}</th>
                            </tr>
                        </thead>

                        {/* Table Body */}
                        <tbody className="divide-y divide-gray-200">
                            {trainingLoading ? <tr><td colSpan={6}>
                                <div className="flex justify-center py-5">
                                    <BounceLoader color="#024a71" size={25} />
                                </div>

                            </td></tr> : trainings.length > 0 ? trainings.map((training: ITraining, index: number) => (
                                <tr
                                    key={index}
                                    className="hover:bg-gray-50 transition-colors"
                                >
                                    {/* Job Title / Date / Job ID */}
                                    <td className="px-6 py-4 font-bold">
                                        {lang === 'en' ? training.en_name : training.ar_name}
                                    </td>

                                    {/* Action */}
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center">
                                            {training.image ? <img src={`${axiosInst.defaults.baseURL}${training.image}`} alt="courseImg" width={50} />
                                                : <p className="font-semibold text-gray-500 w-40">{t("No thumbnail")}!</p>}

                                        </div>
                                    </td>
                                    <td className="px-6 py-4 w-40">

                                        <Link to={`${training.link_path}`} className="text-sky-500 hover:text-sky-700">
                                            {t("Course link")}
                                        </Link>

                                    </td>

                                    {/* Fee/End Rate */}
                                    <td className="px-6 py-4">
                                        {training.price}
                                    </td>

                                    {/* Location */}
                                    <td className="px-6 py-4">
                                        {lang === 'en' ? training.description : training.ar_description}
                                    </td>


                                    <td className="px-6 py-4 text-center whitespace-nowrap">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() => getTrainingById(training.id!)}
                                                className="p-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition duration-200"
                                            >
                                                <PenSquare className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => { setDeleteModal(!deleteModal), setTrainingId(training.id!) }}
                                                className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition duration-200"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : <tr><td colSpan={6}>
                                <div className="text-center py-5 font-bold">
                                    {t("No Courses Found")}
                                </div>

                            </td></tr>}
                        </tbody>

                    </table>
                    <div className="flex  justify-between items-center gap-4 p-5 bg-white border-t border-gray-100 rounded-b-lg">


                        {/* Pagination controls */}
                        <div className="flex items-center">
                            {/* Previous button */}
                            <button
                                className={`flex items-center justify-center h-10 w-10 rounded-lg mr-2 transition-colors duration-200 ${pageNum > 1
                                    ? "text-gray-600 hover:bg-sky-50 hover:text-sky-600 border border-gray-200"
                                    : "text-gray-300 cursor-not-allowed border border-gray-100"
                                    }`}
                                onClick={() => pageNum > 1 && setPageNum(pageNum - 1)}
                                disabled={pageNum === 1}
                                aria-label="Previous page"
                            >
                                {lang === "en" ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                            </button>
                            <div className="flex items-center space-x-1">
                                {pageNumbers.map((pageNo: string, index: number) => (
                                    <button
                                        key={index}
                                        className={`flex items-center justify-center h-10 w-10 rounded-lg mx-1 transition-all duration-200 ${Number(pageNo) === pageNum
                                            ? "bg-sky-600 text-white font-medium shadow-sm"
                                            : pageNo === "..."
                                                ? "text-gray-400 cursor-default"
                                                : "text-gray-700 hover:bg-sky-50 hover:text-sky-600 border border-gray-200"
                                            }`}
                                        onClick={() => {
                                            if (pageNo !== "...") {
                                                setPageNum(Number(pageNo));
                                                localStorage.setItem("page", pageNo.toString());
                                            }
                                        }}
                                        disabled={pageNo === "..."}
                                    >
                                        <span dir="rtl">
                                            {typeof pageNo === "string"
                                                ? pageNo.toLocaleString()
                                                : pageNo}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <button
                                className={`flex items-center justify-center h-10 w-10 rounded-lg ml-2 transition-colors duration-200 ${pageNum < totalPages
                                    ? "text-gray-600 hover:bg-sky-50 hover:text-sky-600 border border-gray-200"
                                    : "text-gray-300 cursor-not-allowed border border-gray-100"
                                    }`}
                                onClick={() =>
                                    pageNum < totalPages && setPageNum(pageNum + 1)
                                }
                                disabled={pageNum === totalPages}
                                aria-label="Next page"
                            >
                                {lang === "en" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AddTraining
