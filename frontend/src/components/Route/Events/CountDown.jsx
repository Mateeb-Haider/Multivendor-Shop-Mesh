import React, { useEffect, useState } from "react";

const calculateTimeLeft = (finishDate) => {
  const difference = +new Date(finishDate) - +new Date();
  if (!(difference > 0)) return null;
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    mins: Math.floor((difference / (1000 * 60)) % 60),
    secs: Math.floor((difference / 1000) % 60),
  };
};

const CountDown = ({ data }) => {
  const [timeLeft, setTimeLeft] = useState(() =>
    calculateTimeLeft(data?.finish_date),
  );

  useEffect(() => {
    const timer = setInterval(
      () => setTimeLeft(calculateTimeLeft(data?.finish_date)),
      1000,
    );
    return () => clearInterval(timer);
  }, [data?.finish_date]);

  if (!timeLeft) {
    return <span className="text-[#d55b45] font-[600]">Event ended</span>;
  }

  return (
    <div>
      <p className="text-[13px] text-gray-500 mb-1.5">Offer ends in</p>
      <div className="flex gap-2">
        {Object.entries(timeLeft).map(([label, value]) => (
          <div
            key={label}
            className="min-w-[56px] rounded-md bg-green-50 border border-green-100 px-2 py-1.5 text-center"
          >
            <div className="text-[18px] 800px:text-[20px] font-bold text-green-600 leading-none">
              {String(value).padStart(2, "0")}
            </div>
            <div className="text-[11px] text-gray-500 uppercase mt-1">
              {label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CountDown;
