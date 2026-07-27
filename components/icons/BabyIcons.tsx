'use client';

import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

// Custom Baby Bottle Icon (Mamadeira)
export const BabyBottleIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', size }) => {
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      {/* Nipple / Teat */}
      <path
        d="M26 13C26 8.5 28.5 6 32 6C35.5 6 38 8.5 38 13V16H26V13Z"
        fill="#FFD1B3"
        stroke="#E07A5F"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottle Ring / Collar */}
      <rect
        x="21"
        y="16"
        width="22"
        height="7"
        rx="3.5"
        fill="#FF9F1C"
        stroke="#E67E22"
        strokeWidth="2.5"
      />
      {/* Bottle Body */}
      <path
        d="M22 23H42V51C42 55.4183 38.4183 59 34 59H30C25.5817 59 22 55.4183 22 51V23Z"
        fill="#FFFFFF"
        stroke="#3B82F6"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Milk Fill Level */}
      <path
        d="M23.5 34C26.5 33 29.5 35 32.5 34C35.5 33 38.5 35 40.5 34V51C40.5 54.0376 38.0376 56.5 35 56.5H29C25.9624 56.5 23.5 54.0376 23.5 51V34Z"
        fill="#E0F2FE"
      />
      {/* Measurement Lines */}
      <line x1="26" y1="30" x2="29" y2="30" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="26" y1="37" x2="31" y2="37" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="26" y1="44" x2="29" y2="44" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
      {/* Bottle Shine */}
      <path
        d="M38 27V48"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
    </svg>
  );
};

// Custom Glass Jar Icon (Pote de Vidro)
export const GlassJarIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', size }) => {
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      {/* Jar Lid / Cap */}
      <rect
        x="20"
        y="8"
        width="24"
        height="8"
        rx="3"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="2.5"
      />
      {/* Neck */}
      <rect
        x="23"
        y="16"
        width="18"
        height="4"
        fill="#BAE6FD"
        stroke="#0284C7"
        strokeWidth="2"
      />
      {/* Glass Body */}
      <path
        d="M17 20H47C49.2091 20 51 21.7909 51 24V52C51 55.3137 48.3137 58 45 58H19C15.6863 58 13 55.3137 13 52V24C13 21.7909 14.7909 20 17 20Z"
        fill="#FFFFFF"
        stroke="#0284C7"
        strokeWidth="2.5"
      />
      {/* Milk Fill */}
      <path
        d="M14.5 32C18 31 22 33 26 32C30 31 34 33 38 32C42 31 46 32.5 49.5 32V52C49.5 54.4853 47.4853 56.5 45 56.5H19C16.5147 56.5 14.5 54.4853 14.5 52V32Z"
        fill="#E0F2FE"
      />
      {/* Measurement Lines */}
      <line x1="18" y1="36" x2="22" y2="36" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="43" x2="25" y2="43" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="50" x2="22" y2="50" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      {/* Cute Drop on Jar */}
      <path
        d="M36 40C36 40 32 44 32 46C32 48.2 33.8 50 36 50C38.2 50 40 48.2 40 46C40 44 36 40 36 40Z"
        fill="#38BDF8"
      />
      {/* Glass Shine */}
      <path
        d="M45 25V51"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
    </svg>
  );
};

// Custom Breast Pump Icon (Bomba Extratora)
export const BreastPumpIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', size }) => {
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      {/* Funnel / Shield (Funil de Sucção) */}
      <path
        d="M12 12C12 12 24 22 28 26V34C24 38 12 48 12 48"
        stroke="#EC4899"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12V48"
        stroke="#EC4899"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Valve Connector / Top Housing */}
      <rect
        x="26"
        y="24"
        width="16"
        height="12"
        rx="3"
        fill="#F472B6"
        stroke="#DB2777"
        strokeWidth="2.5"
      />

      {/* Pump Mechanism Tube / Top Lever */}
      <path
        d="M34 24V14C34 11 38 8 46 8"
        stroke="#DB2777"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="48" cy="8" r="4" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />

      {/* Collection Bottle Base */}
      <path
        d="M26 36H42V53C42 56.3137 39.3137 59 36 59H32C28.6863 59 26 56.3137 26 53V36Z"
        fill="#FFFFFF"
        stroke="#DB2777"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Milk Level Fill */}
      <path
        d="M27.5 44C30 43 32 45 34 44C36 43 38 45 40.5 44V53C40.5 55.2 38.7 57 36.5 57H31.5C29.3 57 27.5 55.2 27.5 53V44Z"
        fill="#FCE7F3"
      />

      {/* Droplet in connector */}
      <path
        d="M34 28C34 28 32 30.5 32 31.5C32 32.6 32.9 33.5 34 33.5C35.1 33.5 36 32.6 36 31.5C36 30.5 34 28 34 28Z"
        fill="#EC4899"
      />
    </svg>
  );
};

export const BabyDiaperIcon: React.FC<IconProps> = ({ className = 'w-8 h-8', size }) => {
  const style = size ? { width: `${size}px`, height: `${size}px` } : undefined;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
    >
      {/* Main Diaper Shape */}
      <path
        d="M10 18C10 16.3431 11.3431 15 13 15H51C52.6569 15 54 16.3431 54 18V25C54 38 43 51 32 51C21 51 10 38 10 25V18Z"
        fill="#FFFFFF"
        stroke="#0284C7"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Diaper Waistband Pattern */}
      <path
        d="M10 22H54"
        stroke="#0EA5E9"
        strokeWidth="2.5"
        strokeDasharray="3 3"
      />
      {/* Left Tape Fastener */}
      <rect
        x="12"
        y="17"
        width="10"
        height="7"
        rx="2"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="1.5"
      />
      {/* Right Tape Fastener */}
      <rect
        x="42"
        y="17"
        width="10"
        height="7"
        rx="2"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="1.5"
      />
      {/* Front Fold / Contour */}
      <path
        d="M18 22C18 33 24 43 32 43C40 43 46 33 46 22"
        stroke="#BAE6FD"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Cute Heart in Center */}
      <path
        d="M32 32C32 32 28.5 29 28.5 27.2C28.5 25.8 29.6 24.8 30.9 24.8C31.7 24.8 32 25.2 32 25.2C32 25.2 32.3 24.8 33.1 24.8C34.4 24.8 35.5 25.8 35.5 27.2C35.5 29 32 32 32 32Z"
        fill="#F43F5E"
      />
    </svg>
  );
};
