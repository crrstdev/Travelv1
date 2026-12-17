import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill={inverted ? '#FFFFFF' : '#008B72'} />
        <path
          d="M8 21.5C8 17.9101 10.9101 15 14.5 15H22.2C24.851 15 27 17.149 27 19.8V21.5H8Z"
          fill={inverted ? '#008B72' : '#FFFFFF'}
        />
        <path
          d="M11.5 15L14.2 10.8C14.7 10.05 15.55 9.6 16.45 9.6H21.2C22.25 9.6 23.2 10.2 23.65 11.15L25.4 15H11.5Z"
          fill="#FFA500"
        />
        <circle cx="13" cy="23.2" r="2.6" fill={inverted ? '#20252B' : '#20252B'} />
        <circle cx="23" cy="23.2" r="2.6" fill={inverted ? '#20252B' : '#20252B'} />
      </svg>
      <span
        className={`text-lg font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#20252B]'
        }`}
      >
        Sahabat <span className="text-[#008B72]">Holiday</span>
      </span>
    </span>
  );
};
