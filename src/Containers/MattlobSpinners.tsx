import  { JSX } from 'react';

const MattlobSpinner = ({ variant = 'pulse', size = 'md', color = 'blue' }) => {
  const sizeClasses: Record<string, string> = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32',
  };

  const colorClasses: Record<string, string> = {
    blue: 'text-[#3c74b6]',
    white: 'text-[#fff]',
    green: 'text-green-500',
    red: 'text-red-500',
    orange: 'text-orange-500',
  };

  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const colorClass = colorClasses[color] || colorClasses.blue;

  // 1️⃣ Pulse Spinner
  const PulseSpinner = () => (
    <div className={`relative flex items-center justify-center ${sizeClass}`}>
      <div className={`absolute ${sizeClass} ${colorClass} opacity-75 rounded-full animate-ping`} />
      <div className={` ${sizeClass} flex items-center justify-center`}>
        <img src="/logoWhite.png" alt="logo" className="w-10 h-10" />
      </div>
    </div>
  );

  // 2️⃣ Rotating Border
  const RotateBorderSpinner = () => (
    <div className={`relative ${sizeClass}`}>
      <div className={`border-4 border-gray-200 rounded-full animate-spin border-t-current ${colorClass} ${sizeClass}`} />
      <div className=" flex items-center justify-center">
        <img src="/logoWhite.png" alt="logo" className="w-10 h-10" />
      </div>
    </div>
  );

  // 3️⃣ Bouncing Dots
  const BouncingDotsSpinner = () => (
    <div className={`flex flex-col items-center justify-center gap-2 ${sizeClass}`}>
      <img src="/logoWhite.png" alt="logo" className="w-10 h-10" />
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`w-2 h-2 ${colorClass} bg-current rounded-full`}
            style={{
              animation: `bounce 1.4s ease-in-out ${i * 0.16}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );

  // 4️⃣ Orbit Spinner
  const OrbitSpinner = () => (
    <div className={`relative flex items-center justify-center ${sizeClass}`}>
      <img src="/logoWhite.png" alt="logo" className="w-10 h-10" />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute w-full h-full"
          style={{
            animation: `spin 1.5s linear infinite`,
            animationDelay: `${i * 0.5}s`,
          }}
        >
          <div className={`absolute top-0 left-1/2 w-2 h-2 -ml-1 ${colorClass} bg-current rounded-full`} />
        </div>
      ))}
    </div>
  );

  // 5️⃣ Flip Card Spinner
  const FlipCardSpinner = () => (
    <div className={`${sizeClass} relative`} style={{ perspective: '1000px' }}>
      <div
        className={` flex items-center justify-center ${colorClass}`}
        style={{
          width: '100%',
          height: '100%',
          animation: 'flipY 1.5s ease-in-out infinite',
          transformStyle: 'preserve-3d',
        }}
      >
        <img src="/logoWhite.png" alt="logo" className="w-10 h-10" />
      </div>
    </div>
  );

  const spinners: Record<string, JSX.Element> = {
    pulse: <PulseSpinner />,
    rotate: <RotateBorderSpinner />,
    bounce: <BouncingDotsSpinner />,
    orbit: <OrbitSpinner />,
    flip: <FlipCardSpinner />,
  };

  return spinners[variant] || spinners.pulse;
};

export default MattlobSpinner;
