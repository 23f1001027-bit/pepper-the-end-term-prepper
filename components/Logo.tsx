export function PepperMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M17 7c2-3 5-4 8-3-1 1-2 2-2 4" fill="none" stroke="#1fa463" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 8c4-2 11 0 11 6 0 8-8 14-17 15-2 0-3-2-1-3 5-3 6-8 5-13 0-2 0-4 2-5z" fill="#fff" stroke="#161513" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 11c-1 4 0 8-3 12" fill="none" stroke="#161513" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PepperBig({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      <path d="M64 26c7-11 18-15 30-11-4 3-8 7-8 14" fill="none" stroke="#1fa463" strokeWidth="9" strokeLinecap="round" />
      <path d="M45 30c16-8 42 0 42 23 0 30-30 52-63 56-8 1-11-7-4-11 18-11 22-30 19-48-1-9 0-16 6-20z" fill="#e5484d" stroke="#161513" strokeWidth="5" strokeLinejoin="round" />
      <path d="M58 40c-3 15 0 29-12 44" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
