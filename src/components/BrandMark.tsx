import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false }) => {
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <span className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#008B72] to-[#006A55] shadow-sm overflow-hidden p-1">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-full h-full drop-shadow-xs"
        >
          {/* Curved road underneath */}
          <path
            d="M3 26C11 26 19 22 33 20"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Car body */}
          <path
            d="M7 21C7 18.2386 9.23858 16 12 16H24C26.7614 16 29 18.2386 29 21V22.5H7V21Z"
            fill="#FFFFFF"
          />
          {/* Car roof / windshield */}
          <path
            d="M10.5 16L13.2 11.6C13.65 10.9 14.4 10.5 15.2 10.5H20.8C21.6 10.5 22.35 10.9 22.8 11.6L25.5 16H10.5Z"
            fill="#FFA500"
          />
          {/* Wheels */}
          <circle cx="12.5" cy="23.5" r="2.5" fill="#20252B" />
          <circle cx="23.5" cy="23.5" r="2.5" fill="#20252B" />
          <circle cx="12.5" cy="23.5" r="1" fill="#FFFFFF" />
          <circle cx="23.5" cy="23.5" r="1" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={`text-lg font-extrabold tracking-tight leading-tight ${
            inverted ? 'text-white' : 'text-[#20252B]'
          }`}
        >
          Sahabat <span className="text-[#008B72]">Holiday</span>
        </span>
        <span className="text-[10px] font-medium tracking-wider text-slate-500 uppercase leading-none mt-0.5">
          Perjalanan Terbaik, Sahabat Setia
        </span>
      </span>
    </span>
  );
};
