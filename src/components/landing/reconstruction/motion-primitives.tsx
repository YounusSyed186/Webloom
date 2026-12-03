'use client';

import React from 'react';

export function ScrollProgressThread() {
  return null;
}

export function CinematicCameraScene({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
  perspective?: number;
  enterRotateX?: number;
  exitRotateX?: number;
  enterY?: number;
  exitY?: number;
}) {
  return <div className={`relative w-full ${className}`}>{children}</div>;
}

export function CinematicSectionBridge({
  variant = 'gold',
}: {
  variant?: 'gold' | 'sage';
}) {
  return (
    <div
      aria-hidden="true"
      className="relative w-full h-6 flex flex-col items-center justify-center pointer-events-none"
    >
      <div
        className={`w-[1px] h-full ${
          variant === 'gold' ? 'bg-[#C89D54]/40' : 'bg-[#7E9674]/40'
        }`}
      />
    </div>
  );
}

export function MagneticWrapper({
  children,
  className = 'inline-block',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function Tilt3DCard({
  children,
  className = '',
  style,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scaleOnHover?: number;
  style?: React.CSSProperties | Record<string, unknown>;
}) {
  return (
    <div style={style as React.CSSProperties} className={className}>
      {children}
    </div>
  );
}

export function AnimatedCounter({
  value,
  suffix = '',
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span>
      {formatted}
      {suffix}
    </span>
  );
}
