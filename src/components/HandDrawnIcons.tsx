import React from 'react';

export type LandmarkIconKind =
  | 'basecamp'
  | 'airport'
  | 'bridge'
  | 'coast'
  | 'lavender'
  | 'jetty'
  | 'cliff'
  | 'lighthouse'
  | 'arch'
  | 'ferry'
  | 'beach'
  | 'lookout'
  | 'bay'
  | 'roadblock'
  | 'mountain'
  | 'harbor'
  | 'winery'
  | 'museum'
  | 'market'
  | 'gallery';

export const HandDrawnLandmarkIcon: React.FC<{
  kind: LandmarkIconKind;
  className?: string;
}> = ({ kind, className = 'w-6 h-6' }) => {
  const common = {
    viewBox: '0 0 36 36',
    fill: 'none',
    className,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (kind) {
    case 'basecamp':
      return (
        <svg {...common}>
          <path d="M5 17.5L18 6.5L31 17.5" stroke="#5a341b" strokeWidth="2.4" />
          <path d="M8.5 15.5V29.5H27.5V15.5" fill="#f7deb0" stroke="#5a341b" strokeWidth="2.2" />
          <rect x="15" y="20.5" width="6" height="9" rx="1" fill="#c2512d" stroke="#5a341b" strokeWidth="1.8" />
          <path d="M23.5 8V12.5" stroke="#5a341b" strokeWidth="2.4" />
          <circle cx="18" cy="14.5" r="2" fill="#e8a838" stroke="#5a341b" strokeWidth="1.5" />
        </svg>
      );

    case 'airport':
      return (
        <svg {...common}>
          <path
            d="M7 22L16 18L20 7.5L23 8.5L21.5 18L28.5 19.5L30.5 16.5L32 17.5L29.5 23.5L23.5 24.5L21 21.5L12.5 25L9 28L7 27L10 23L7 22Z"
            fill="#eab64d"
            stroke="#4a321f"
            strokeWidth="2"
          />
        </svg>
      );

    case 'lighthouse':
      return (
        <svg {...common}>
          <path d="M13 29L15 12H21L23 29H13Z" fill="#faf5e8" stroke="#3b2818" strokeWidth="2.1" />
          <path d="M14.3 17.5H21.7M13.6 23.5H22.4" stroke="#c2512d" strokeWidth="3" />
          <rect x="14.5" y="8" width="7" height="4" fill="#f6c445" stroke="#3b2818" strokeWidth="1.9" />
          <path d="M13.5 8L18 4.5L22.5 8H13.5Z" fill="#c2512d" stroke="#3b2818" strokeWidth="1.9" />
          <path d="M7 9.5L12 10M29 9.5L24 10" stroke="#e9a92b" strokeWidth="2.1" />
          <path d="M8 29.5C11.5 27.5 14.5 31 18 29.5C21.5 28 24.5 31 28 29.5" stroke="#2a7886" strokeWidth="2.2" />
        </svg>
      );

    case 'cliff':
      return (
        <svg {...common}>
          <path d="M6 28V12L13 9L17 14L22 7.5L28 11V28H6Z" fill="#b88c5a" stroke="#3b2818" strokeWidth="2.1" />
          <path d="M12 11V27M21 9V27M17 14V27" stroke="#5a3e25" strokeWidth="1.6" />
          <path d="M4 28.5C8 26.5 12 30.5 16 28.5C20 26.5 24 30.5 28 28.5C30 27.5 31.5 28 32.5 29" stroke="#2a7886" strokeWidth="2.3" />
        </svg>
      );

    case 'arch':
      return (
        <svg {...common}>
          <path
            d="M5 28L7 11L15 9L28 11L30 28H23V19C23 16 20.5 14.5 18 14.5C15.5 14.5 13 16 13 19V28H5Z"
            fill="#c79564"
            stroke="#3b2818"
            strokeWidth="2.1"
          />
          <path d="M11 29C14.5 27 18 30.5 21.5 28.5C24 27.2 26.5 29.5 29 28.5" stroke="#2a7886" strokeWidth="2.1" />
        </svg>
      );

    case 'lavender':
      return (
        <svg {...common}>
          <path d="M12 29C13.5 22 14 16 13 9M18 29V8M24 29C22.5 22 22 16 23 9" stroke="#4f6d3a" strokeWidth="2" />
          <ellipse cx="13" cy="10" rx="2.2" ry="3.2" fill="#845ec2" stroke="#3b2818" strokeWidth="1.4" />
          <ellipse cx="13.3" cy="15" rx="2" ry="2.6" fill="#9b7ad6" stroke="#3b2818" strokeWidth="1.3" />
          <ellipse cx="18" cy="8.5" rx="2.4" ry="3.5" fill="#764eb8" stroke="#3b2818" strokeWidth="1.4" />
          <ellipse cx="18" cy="14" rx="2.2" ry="2.8" fill="#9b7ad6" stroke="#3b2818" strokeWidth="1.3" />
          <ellipse cx="23" cy="10" rx="2.2" ry="3.2" fill="#845ec2" stroke="#3b2818" strokeWidth="1.4" />
          <ellipse cx="22.7" cy="15" rx="2" ry="2.6" fill="#9b7ad6" stroke="#3b2818" strokeWidth="1.3" />
          <path d="M10 29H26" stroke="#5a3e25" strokeWidth="2.2" />
        </svg>
      );

    case 'jetty':
    case 'ferry':
      return (
        <svg {...common}>
          <path d="M6 21L9 26.5H27L30 21L18 18.5L6 21Z" fill="#f3b63a" stroke="#3b2818" strokeWidth="2.1" />
          <rect x="12" y="13" width="12" height="6.5" rx="1" fill="#faf5e8" stroke="#3b2818" strokeWidth="1.9" />
          <path d="M16 9.5H20V13H16V9.5Z" fill="#c2512d" stroke="#3b2818" strokeWidth="1.8" />
          <path d="M5 29C9 27 13 31 17 29C21 27 25 31 31 28.5" stroke="#2a7886" strokeWidth="2.2" />
        </svg>
      );

    case 'roadblock':
      return (
        <svg {...common}>
          <path d="M9 13V29M27 13V29" stroke="#5c3a1e" strokeWidth="2.8" />
          <rect x="5" y="10" width="26" height="8.5" rx="1.5" fill="#f2b238" stroke="#3b2818" strokeWidth="2.1" />
          <path d="M9 10L5.5 18.5M17 10L13.5 18.5M25 10L21.5 18.5M30.5 11.5L28 18.5" stroke="#b93822" strokeWidth="2.6" />
          <path d="M18 4L22.5 11.5H13.5L18 4Z" fill="#d94528" stroke="#3b2818" strokeWidth="1.7" />
        </svg>
      );

    case 'mountain':
      return (
        <svg {...common}>
          <path d="M4 28L14.5 9.5L21 19L25.5 13L32 28H4Z" fill="#6f8b63" stroke="#35281c" strokeWidth="2.1" />
          <path d="M14.5 9.5L11.2 15.2L14 16.5L16 14.5L18.2 15.5L14.5 9.5Z" fill="#faf5e8" stroke="#35281c" strokeWidth="1.5" />
          <path d="M14.5 6V9.5" stroke="#c2512d" strokeWidth="2" />
        </svg>
      );

    case 'lookout':
      return (
        <svg {...common}>
          <path d="M5 28C11 23 14 18 14.5 8M31 28C25 23 22 18 21.5 8" stroke="#c99738" strokeWidth="2.8" />
          <path d="M14.5 8C16.5 15 19.5 15 21.5 8" fill="#e9dab8" stroke="#3b2818" strokeWidth="1.9" />
          <circle cx="18" cy="18" r="3" fill="#c2512d" stroke="#3b2818" strokeWidth="1.7" />
        </svg>
      );

    case 'winery':
      return (
        <svg {...common}>
          <path d="M12 8H24L22.5 16.5C22 20 19.8 21.8 18 21.8C16.2 21.8 14 20 13.5 16.5L12 8Z" fill="#faf5e8" stroke="#3b2818" strokeWidth="2" />
          <path d="M13.2 14.5H22.8L22.3 16.8C21.8 19.5 19.8 21 18 21C16.2 21 14.2 19.5 13.7 16.8L13.2 14.5Z" fill="#8f2d38" />
          <path d="M18 22V29M13.5 29H22.5" stroke="#3b2818" strokeWidth="2.1" />
        </svg>
      );

    case 'museum':
    case 'gallery':
      return (
        <svg {...common}>
          <path d="M5 14L18 7L31 14H5Z" fill="#d8a24a" stroke="#3b2818" strokeWidth="2" />
          <path d="M8.5 14V26.5M14.8 14V26.5M21.2 14V26.5M27.5 14V26.5" stroke="#3b2818" strokeWidth="2.3" />
          <rect x="5.5" y="26.5" width="25" height="3.2" rx="1" fill="#cfa776" stroke="#3b2818" strokeWidth="1.9" />
        </svg>
      );

    case 'market':
      return (
        <svg {...common}>
          <path d="M5 16L8.5 9H27.5L31 16H5Z" fill="#d35636" stroke="#3b2818" strokeWidth="2" />
          <path d="M5 16C5 18 6.8 19.2 8.8 19.2C10.8 19.2 12.2 18 12.5 16C12.8 18 14.3 19.2 16.3 19.2C18.3 19.2 19.7 18 20 16C20.3 18 21.8 19.2 23.8 19.2C25.8 19.2 27.2 18 27.5 16" fill="#faf5e8" stroke="#3b2818" strokeWidth="1.8" />
          <path d="M8.5 19V29M27.5 19V29M6 29H30" stroke="#3b2818" strokeWidth="2.1" />
          <rect x="12" y="23" width="12" height="6" fill="#e6b86a" stroke="#3b2818" strokeWidth="1.8" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="18" cy="17" r="7.5" fill="#e8b24c" stroke="#3b2818" strokeWidth="2.1" />
          <path d="M7 27.5C11 25.5 15 29.5 19 27.5C23 25.5 26 29 30 27" stroke="#2a7886" strokeWidth="2.2" />
        </svg>
      );
  }
};

export const VehicleTokenSVG: React.FC<{
  mode: 'car' | 'boat' | 'ferry' | 'walk';
}> = ({ mode }) => {
  if (mode === 'boat') {
    // Tasman Cruises signature Yellow Speedboat!
    return (
      <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#ffcf33] border-2 border-[#2c2117] shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M4 21L10 25H26L32 18L22 17L17 12H12L10 17L4 21Z" fill="#ffdf5d" stroke="#2c2117" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M5 27.5C9 25.5 13 29.5 17 27.5C21 25.5 25 29.5 31 27" stroke="#1b6574" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (mode === 'ferry') {
    return (
      <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#4ba3b0] border-2 border-[#2c2117] shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
          <path d="M5 21L8.5 26H27.5L31 21H5Z" fill="#faf5e8" stroke="#2c2117" strokeWidth="2.1" />
          <rect x="10" y="14" width="16" height="7" rx="1" fill="#f4c44e" stroke="#2c2117" strokeWidth="2" />
          <rect x="15.5" y="10" width="5" height="4" fill="#c2512d" stroke="#2c2117" strokeWidth="1.8" />
        </svg>
      </div>
    );
  }
  // Default: Red/Terracotta Adventure SUV/Car
  return (
    <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#d65b38] border-2 border-[#2c2117] shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
      <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none">
        <path d="M6 22V17.5L10.5 12H23.5L28 17.5L30.5 18.5V23H6V22Z" fill="#faf5e8" stroke="#2c2117" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M12 14.5H22L24.5 17.5H10L12 14.5Z" fill="#88c0c8" stroke="#2c2117" strokeWidth="1.5" />
        <circle cx="11.5" cy="23.5" r="3.2" fill="#2c2117" />
        <circle cx="24.5" cy="23.5" r="3.2" fill="#2c2117" />
      </svg>
    </div>
  );
};
