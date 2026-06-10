import React from 'react';

export default function UmpireIllustration() {
  return (
    <svg
      width="160"
      height="180"
      viewBox="0 0 160 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto text-gray-300 dark:text-gray-600"
    >
      {/* Hat */}
      <rect x="65" y="22" width="30" height="6" rx="1" fill="currentColor" />
      <path d="M54 28H106V32H54V28Z" fill="currentColor" />
      
      {/* Head */}
      <circle cx="80" cy="45" r="11" fill="currentColor" />
      
      {/* Neck */}
      <rect x="77" y="56" width="6" height="4" fill="currentColor" />
      
      {/* Arms (Outstretched - Signaling Wide!) */}
      {/* Left Arm */}
      <rect x="25" y="60" width="45" height="11" rx="2" fill="currentColor" />
      {/* Right Arm */}
      <rect x="90" y="60" width="45" height="11" rx="2" fill="currentColor" />
      
      {/* Body */}
      <rect x="67" y="60" width="26" height="45" rx="3" fill="currentColor" />
      
      {/* Legs */}
      <rect x="69" y="110" width="8" height="35" rx="2" fill="currentColor" />
      <rect x="83" y="110" width="8" height="35" rx="2" fill="currentColor" />
    </svg>
  );
}
