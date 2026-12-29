import React from 'react';

const AVATAR_PALETTES = [
  { bg: '#c8d8e4', color: '#245968', border: '#8eacbb' },
  { bg: '#e2edf2', color: '#2b6777', border: '#a9c2cf' },
  { bg: '#d9eee9', color: '#216b5d', border: '#94c9bc' },
  { bg: '#e4f3ef', color: '#276f61', border: '#a5d3c8' },
  { bg: '#e8eef1', color: '#335f6b', border: '#b5c8cf' },
  { bg: '#d7eee9', color: '#276f61', border: '#9dcec2' },
];

function getInitials(name) {
  if (!name) return '?';
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getPalette(name) {
  if (!name) return AVATAR_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

function CompanyAvatar({ name, size = 'md' }) {
  const palette = getPalette(name);
  const initials = getInitials(name);

  return (
    <span
      className={`company-avatar company-avatar-${size}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.color,
        borderColor: palette.border,
      }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export default CompanyAvatar;
