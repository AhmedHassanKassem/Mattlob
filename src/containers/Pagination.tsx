import { FC, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPageNumbers } from '../Utils/pagination';

interface IPaginationProps {
  pageNum: number;
  totalPages: number;
  setPageNum: (page: number) => void;
  lang?: string;
}

const Pagination: FC<IPaginationProps> = ({ pageNum, totalPages, setPageNum, lang }) => {
  const pageNumbers = useMemo(
    () => getPageNumbers(pageNum, totalPages),
    [pageNum, totalPages]
  );

  return (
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

      {/* Page numbers */}
      <div className="flex items-center space-x-1">
        {pageNumbers.map((pageNo, index) => (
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
            <span dir="rtl">{pageNo.toLocaleString()}</span>
          </button>
        ))}
      </div>

      {/* Next button */}
      <button
        className={`flex items-center justify-center h-10 w-10 rounded-lg ml-2 transition-colors duration-200 ${pageNum < totalPages
          ? "text-gray-600 hover:bg-sky-50 hover:text-sky-600 border border-gray-200"
          : "text-gray-300 cursor-not-allowed border border-gray-100"
          }`}
        onClick={() => pageNum < totalPages && setPageNum(pageNum + 1)}
        disabled={pageNum === totalPages}
        aria-label="Next page"
      >
        {lang === "en" ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
      </button>
    </div>
  );
};

export default Pagination;
