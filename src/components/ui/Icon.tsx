import type { SVGProps } from 'react';

export type IconName =
  'mark' | 'home' | 'start' | 'path' | 'lesson' | 'lab' | 'practice' | 'report' | 'data' | 'help';

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
}

function renderIconPaths(name: IconName) {
  switch (name) {
    case 'mark':
      return (
        <>
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" />
          <path d="M12 8.4v7.2M8.4 12h7.2" />
        </>
      );
    case 'home':
      return (
        <>
          <path d="M3 10.8 12 3.5l9 7.3" />
          <path d="M5.5 9.4V20h13V9.4" />
          <path d="M9.8 20v-5.4h4.4V20" />
        </>
      );
    case 'start':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m10.2 8.6 5.2 3.4-5.2 3.4V8.6Z" />
        </>
      );
    case 'path':
      return (
        <>
          <circle cx="6" cy="6" r="2.1" />
          <circle cx="18" cy="18" r="2.1" />
          <path d="M8.1 6h4.6a3.3 3.3 0 0 1 0 6.6h-1.4a3.3 3.3 0 0 0 0 6.6h5.2" />
        </>
      );
    case 'lesson':
      return (
        <>
          <path d="M12 6.5C10.3 5 8 4.3 4.5 4.5v13c3.5-.2 5.8.5 7.5 2 1.7-1.5 4-2.2 7.5-2v-13C16 4.3 13.7 5 12 6.5Z" />
          <path d="M12 6.5v13" />
        </>
      );
    case 'lab':
      return (
        <>
          <path d="M9 3h6" />
          <path d="M10 3v5.2L4.9 17.6A2.4 2.4 0 0 0 7 21h10a2.4 2.4 0 0 0 2.1-3.4L14 8.2V3" />
          <path d="M7.3 15.5h9.4" />
        </>
      );
    case 'practice':
      return (
        <>
          <path d="M4 20h4.2L19 9.2 14.8 5 4 15.8V20Z" />
          <path d="m13.3 6.5 4.2 4.2" />
          <path d="M12.5 20H20" />
        </>
      );
    case 'report':
      return (
        <>
          <path d="M4 20V4" />
          <path d="M4 20h16" />
          <rect x="7.4" y="12" width="2.8" height="5" rx="0.5" />
          <rect x="12.1" y="8.5" width="2.8" height="8.5" rx="0.5" />
          <rect x="16.8" y="10.5" width="2.8" height="6.5" rx="0.5" />
        </>
      );
    case 'data':
      return (
        <>
          <ellipse cx="12" cy="5.5" rx="7.5" ry="3" />
          <path d="M4.5 5.5v6.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V5.5" />
          <path d="M4.5 12v6.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V12" />
        </>
      );
    case 'help':
      return (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.7 9.3a2.5 2.5 0 1 1 3.8 2.2c-.9.6-1.5 1.1-1.5 2.2" />
          <circle cx="12" cy="17" r="0.7" fill="currentColor" stroke="none" />
        </>
      );
  }
}

export function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {renderIconPaths(name)}
    </svg>
  );
}
