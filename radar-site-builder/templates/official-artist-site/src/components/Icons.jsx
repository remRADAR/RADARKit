/**
 * Architectural inline SVG vector icons unified for dark obsidian surfaces.
 * Uses consistent 1.5px optical stroke weight and balanced geometric coordinates.
 */

const strokeProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export function ExternalIcon(props) {
  return (
    <svg {...strokeProps} width="13" height="13" {...props}>
      <path d="M7 17 17 7" />
      <path d="M9.5 7H17v7.5" />
    </svg>
  );
}

export function ArrowIcon(props) {
  return (
    <svg {...strokeProps} width="15" height="15" {...props}>
      <path d="M4.5 12h15" />
      <path d="m13.5 6.5 6 5.5-6 5.5" />
    </svg>
  );
}

export function ArrowLeftIcon(props) {
  return (
    <svg {...strokeProps} width="15" height="15" {...props}>
      <path d="M19.5 12h-15" />
      <path d="m10.5 6.5-6 5.5 6 5.5" />
    </svg>
  );
}

export function ArrowUpIcon(props) {
  return (
    <svg {...strokeProps} width="14" height="14" {...props}>
      <path d="M12 19V5" />
      <path d="m6.5 10.5 5.5-5.5 5.5 5.5" />
    </svg>
  );
}

export function CloseIcon(props) {
  return (
    <svg {...strokeProps} width="14" height="14" {...props}>
      <path d="M6.5 6.5 17.5 17.5" />
      <path d="M17.5 6.5 6.5 17.5" />
    </svg>
  );
}

export function MenuIcon(props) {
  return (
    <svg {...strokeProps} width="15" height="15" {...props}>
      <path d="M4 8.5h16" />
      <path d="M4 15.5h16" />
    </svg>
  );
}

export function ChevronIcon(props) {
  return (
    <svg {...strokeProps} width="14" height="14" {...props}>
      <path d="m9 6.5 6 5.5-6 5.5" />
    </svg>
  );
}

export function PlayIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      {...props}
    >
      <path d="M8.5 6.2c0-.55.6-.88 1.07-.6l9.65 5.8c.46.27.46.93 0 1.2l-9.65 5.8a.7.7 0 0 1-1.07-.6V6.2Z" />
    </svg>
  );
}

export function DownloadIcon(props) {
  return (
    <svg {...strokeProps} width="14" height="14" {...props}>
      <path d="M12 4.5v10.5" />
      <path d="m7.5 10.75 4.5 4.5 4.5-4.5" />
      <path d="M5 19.5h14" />
    </svg>
  );
}

export function CheckIcon(props) {
  return (
    <svg {...strokeProps} width="11" height="11" {...props}>
      <path d="m4.5 12.5 5 5 10-10" />
    </svg>
  );
}

export function AlertIcon(props) {
  return (
    <svg {...strokeProps} width="11" height="11" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.25v4.5" />
      <circle cx="12" cy="16" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DiscIcon(props) {
  return (
    <svg {...strokeProps} width="14" height="14" {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.25" />
    </svg>
  );
}

/** Crisp geometric brand marks for streaming and social channels. */
export function PlatformIcon({ kind, ...props }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    focusable: false,
    width: 18,
    height: 18,
    ...props,
  };

  if (kind === 'spotify') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M7.6 9.7c3.1-.85 6.4-.55 9.1.85" />
        <path d="M8.4 12.6c2.5-.65 5.2-.4 7.3.75" />
        <path d="M9.2 15.4c1.9-.4 3.9-.2 5.6.65" />
      </svg>
    );
  }

  if (kind === 'appleMusic' || kind === 'apple') {
    return (
      <svg {...common}>
        <path d="M9.5 17.5V7.2l8-1.7v10.3" />
        <path d="M9.5 10.7l8-1.7" />
        <circle cx="7.5" cy="17.5" r="2" />
        <circle cx="15.5" cy="15.8" r="2" />
      </svg>
    );
  }

  if (kind === 'audiomack') {
    return (
      <svg {...common}>
        <path d="M3.5 14.5h2l1.8-5 2.4 8 2.6-10.5 2.4 9.5 2-4.2 1.8 2.2h2" />
      </svg>
    );
  }

  if (kind === 'youtube') {
    return (
      <svg {...common}>
        <rect x="2.75" y="5.5" width="18.5" height="13" rx="3.8" />
        <path d="M10.2 9.4 15.2 12l-5 2.6V9.4Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'instagram') {
    return (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="3.9" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (kind === 'facebook') {
    return (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <path d="M13.5 20.5v-7h2.2l.4-2.5h-2.6V9.5c0-.8.3-1.4 1.4-1.4h1.3V5.9c-.4-.1-1.1-.2-1.8-.2-2 0-3.4 1.2-3.4 3.4V11H8.8v2.5H11v7" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3.5 12h17" />
    </svg>
  );
}
