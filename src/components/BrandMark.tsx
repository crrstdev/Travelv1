import React from 'react';

interface BrandMarkProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'dark',
  className = '',
}) => {
  const stroke = variant === 'light' ? '#FFFFFF' : '#15191D';
  const fillAccent = variant === 'light' ? '#C9D0D5' : '#303840';

  return (
    <span className={`protected-brand-mark inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="30"
        height="34"
        viewBox="0 0 30 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M3 4.5C3 3.67157 3.67157 3 4.5 3H25.5C26.3284 3 27 3.67157 27 4.5V18.2C27 23.6 22.8 28.4 15 31.2C7.2 28.4 3 23.6 3 18.2V4.5Z"
          stroke={stroke}
          strokeWidth="1.7"
        />
        <path d="M15 3.5V30.5" stroke={fillAccent} strokeWidth="0.9" strokeOpacity="0.45" />
        <path d="M3.5 14.5H26.5" stroke={fillAccent} strokeWidth="0.9" strokeOpacity="0.45" />
        <path
          d="M8.5 19.5L13.5 9.5H16.5L11.5 19.5H8.5Z"
          fill={stroke}
        />
        <path
          d="M15.8 19.5L20.8 9.5H22.2L17.2 19.5H15.8Z"
          fill={fillAccent}
        />
      </svg>
      <span
        className={`font-display text-[15px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap ${
          variant === 'light' ? 'text-white' : 'text-[#15191D]'
        }`}
      >
        Sahabat Holiday
      </span>
    </span>
  );
};
