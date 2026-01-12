import { useState } from 'react';

const StarRating = ({
  rating = 0,
  error = "",
  onChange,
}: {
  rating?: number;
  error?: string;
  onChange?: (val: number) => void;
}) => {
  const [hover, setHover] = useState(0);
const renderStar = (index: number) => {
  const value = hover || rating;

  let percent = 0;
  if (value >= index + 1) percent = 100;
  else if (value >= index + 0.5) percent = 50;

  return (
    <div key={index} className="relative w-5 h-5">
      <svg
        viewBox="0 0 24 24"
        className="w-full h-full cursor-pointer"
      >
        <defs>
          <clipPath id={`clip-${index}`}>
<rect x="0" y="0" width={`${percent}%`} height="100%" />
       </clipPath>
        </defs>

        {/* النجمة الفاضية */}
        <path
          fill="none"
          stroke="#0ea5e9"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 17.27L18.18 21 16.54 13.97 22 9.24 14.81 8.63 12 2 9.19 8.63 2 9.24 7.46 13.97 5.82 21 12 17.27z"
        />

        {/* النجمة الممتلئة */}
        {percent > 0 && (
          <path
            clipPath={`url(#clip-${index})`}
            fill="#0ea5e9"
            stroke="#0ea5e9"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 17.27L18.18 21 16.54 13.97 22 9.24 14.81 8.63 12 2 9.19 8.63 2 9.24 7.46 13.97 5.82 21 12 17.27z"
          />
        )}
      </svg>

      {/* hover نصف */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 cursor-pointer`}
        onMouseEnter={() => setHover(index + 0.5)}
        onMouseLeave={() => setHover(0)}
        onClick={() => onChange?.(index + 0.5)}
      />

      {/* hover كامل */}
      <div
       className={`absolute inset-y-0 right-0 w-1/2 cursor-pointer`}
        onMouseEnter={() => setHover(index + 1)}
        onMouseLeave={() => setHover(0)}
        onClick={() => onChange?.(index + 1)}
      />
       
    </div>
   
  );
};



  return (
    <div className="flex items-center gap-1">
      <span className='flex' dir='ltr'>{[0, 1, 2, 3, 4].map((i) => renderStar(i))}</span>
      {error && <p className='text-red-500 text-xs'>{error}</p>}
    </div>
  );
};

export default StarRating;
