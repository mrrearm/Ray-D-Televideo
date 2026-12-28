import { useState } from 'react';
import rayDIconUrl from '../assets/images/ray_d_icon_1798449191530.jpg';

interface AppIconProps {
  size?: number;
  className?: string;
}

export function AppIcon({ size = 32, className = '' }: AppIconProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-[22%] bg-[#131418] flex items-center justify-center overflow-hidden ${className}`}
        aria-label="Ray D Televideo"
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
          <rect width="64" height="64" fill="#131418" />
          <rect x="16" y="16" width="17" height="3.5" fill="#F4F4F0" />
          <rect x="16" y="21.5" width="15" height="3" fill="#F5C518" />
          <rect x="16" y="26.5" width="15" height="3" fill="#F4F4F0" />
          <path
            d="M33 16h5c6.5 0 11 4.2 11 9.8s-4.5 9.8-11 9.8h-5v-3.5h4.6c4.5 0 7.6-2.7 7.6-6.3s-3.1-6.3-7.6-6.3H33V16z"
            fill="#F4F4F0"
          />
          <rect x="31" y="32" width="4" height="4" fill="#E5484D" />
          <path d="M16 32h13v16h-3v-9.5L20 48h-4v-3l7.5-9.5H16V32z" fill="#F5C518" />
          <rect x="29" y="32" width="2.2" height="16" fill="#F4F4F0" />
          <path d="M35 36h6.5L49 48h-4.4l-6.2-10-3.4 3v-5z" fill="#F5C518" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={rayDIconUrl}
      alt="Ray D Televideo"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-[22%] object-cover select-none ${className}`}
    />
  );
}
