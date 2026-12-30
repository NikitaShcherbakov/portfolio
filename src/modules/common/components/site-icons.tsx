import type { ReactNode } from 'react';

export type IconProps = {
  className: string;
};

type SiteIconProps = IconProps & {
  children: ReactNode;
};

function SiteIcon({ children, className }: SiteIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function HomeIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M3 11 12 4l9 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5h4v5" />
    </SiteIcon>
  );
}

export function CvIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5M8.5 13h7M8.5 16.5h5" />
    </SiteIcon>
  );
}

export function GamesIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M7.5 7h9a4.5 4.5 0 0 1 4.4 5.5l-.9 4.2a2.5 2.5 0 0 1-4.3 1.1L13.5 15h-3l-2.2 2.8A2.5 2.5 0 0 1 4 16.7l-.9-4.2A4.5 4.5 0 0 1 7.5 7z" />
      <path d="M8 10v3M6.5 11.5h3M15.5 11h.01M17.5 12.5h.01" />
    </SiteIcon>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </SiteIcon>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </SiteIcon>
  );
}

export function EmailIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 7 8.5-7" />
    </SiteIcon>
  );
}

export function TelegramIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M21 4 3 11l6 2.5L11.5 20l3-4.5 5 3.5z" />
      <path d="m9 13.5 7-5" />
    </SiteIcon>
  );
}

export function LinkedinIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10.5V16M8 7.5v.01M12 16v-5.5M12 13c0-1.5 1-2.5 2.3-2.5S16 11.3 16 13v3" />
    </SiteIcon>
  );
}

export function GithubIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
    </SiteIcon>
  );
}

export function PhoneIcon({ className }: IconProps) {
  return (
    <SiteIcon className={className}>
      <path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2z" />
    </SiteIcon>
  );
}
