import type { NeedKey, RoomId } from '../types/game';

export function CoinIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#FFBE0B" stroke="#D97706" strokeWidth="2" />
      <circle cx="12" cy="12" r="7" fill="#FFD166" />
      <path
        d="M12 7.2L13.4 10.1L16.6 10.5L14.2 12.7L14.8 15.8L12 14.3L9.2 15.8L9.8 12.7L7.4 10.5L10.6 10.1L12 7.2Z"
        fill="#D97706"
      />
    </svg>
  );
}

export function NeedIcon({ need, size = 20 }: { need: NeedKey; size?: number }) {
  if (need === 'hunger') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 6C12 4 14 2.5 16 2.5C16 4.5 14.5 6 12 6Z" fill="#2EC4B6" />
        <path
          d="M12 6.5C8.5 5.5 5 8 5 12.2C5 16.5 8 20.5 10.5 20.5C11.4 20.5 11.7 20 12 20C12.3 20 12.6 20.5 13.5 20.5C16 20.5 19 16.5 19 12.2C19 8 15.5 5.5 12 6.5Z"
          fill="#FF4D6D"
        />
        <ellipse cx="9.2" cy="10.8" rx="1.4" ry="2.4" transform="rotate(-18 9.2 10.8)" fill="#FF8FA3" />
      </svg>
    );
  }
  if (need === 'energy') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"
          fill="#7C3AED"
          stroke="#5B21B6"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="16.5" cy="6.5" r="1.5" fill="#FFD166" />
        <circle cx="19.5" cy="9.5" r="1" fill="#FFD166" />
      </svg>
    );
  }
  if (need === 'mood') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#FF9F1C" stroke="#D97706" strokeWidth="1.5" />
        <path d="M5.5 7.5C9 9.5 15 9.5 18.5 7.5" stroke="#FFF3D6" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M5.5 16.5C9 14.5 15 14.5 18.5 16.5" stroke="#FFF3D6" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3C12 3 6 10 6 14.5A6 6 0 0 0 18 14.5C18 10 12 3 12 3Z"
        fill="#38BDF8"
        stroke="#0284C7"
        strokeWidth="1.5"
      />
      <circle cx="9.8" cy="13.8" r="1.5" fill="#E0F2FE" />
    </svg>
  );
}

export function RoomIcon({ room, size = 22 }: { room: RoomId; size?: number }) {
  if (room === 'living') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="8" width="16" height="8" rx="3" fill="#FF8FAB" />
        <rect x="2" y="11" width="4" height="7" rx="2" fill="#FB6F92" />
        <rect x="18" y="11" width="4" height="7" rx="2" fill="#FB6F92" />
        <rect x="5" y="14" width="14" height="4" rx="1.5" fill="#FB6F92" />
      </svg>
    );
  }
  if (room === 'kitchen') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 13H20L18.2 19H5.8L4 13Z" fill="#FF5D8F" />
        <ellipse cx="12" cy="13" rx="7.5" ry="2.4" fill="#FFD166" />
        <path d="M9 8.5C9 7 10 6.5 10 5M15 8.5C15 7 16 6.5 16 5" stroke="#FF9F1C" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (room === 'bedroom') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="11" width="18" height="7" rx="2.5" fill="#9B5DE5" />
        <rect x="4" y="7" width="6" height="5" rx="2" fill="#FFD166" />
        <rect x="10" y="9" width="10" height="4" rx="2" fill="#E9D5FF" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 13H21V15A5 5 0 0 1 16 20H8A5 5 0 0 1 3 15V13Z" fill="#38BDF8" />
      <circle cx="8" cy="8.5" r="2.2" fill="#BAE6FD" />
      <circle cx="13.5" cy="7" r="2.8" fill="#7DD3FC" />
      <circle cx="17.5" cy="9.5" r="1.8" fill="#BAE6FD" />
    </svg>
  );
}

export function ShopIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 8H19L18 20H6L5 8Z" fill="#FF5D8F" stroke="#BE123C" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8.5 8V6.5A3.5 3.5 0 0 1 15.5 6.5V8" stroke="#BE123C" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function DecorIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="14" height="6" rx="2.5" fill="#FF9F1C" stroke="#D97706" strokeWidth="1.6" />
      <path d="M18 7H20V11L12 13V16" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="10" y="15" width="4" height="6" rx="2" fill="#38BDF8" />
    </svg>
  );
}

export function SoundIcon({ enabled, size = 20 }: { enabled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9.5H8L13.5 5V19L8 14.5H4V9.5Z" fill="#3A86FF" />
      {enabled ? (
        <path d="M16.5 8.5C18 10 18 14 16.5 15.5M19 6.5C21.5 9.2 21.5 14.8 19 17.5" stroke="#3A86FF" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M16 9L21 15M21 9L16 15" stroke="#FF4D6D" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function SettingsIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="#475569" strokeWidth="2.4" />
      <path
        d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
        stroke="#475569"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
