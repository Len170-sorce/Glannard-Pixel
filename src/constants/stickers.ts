export const STICKER_SVGS = {
  shades: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60">
    <filter id="shades-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.45"/>
    </filter>
    <g filter="url(#shades-shadow)">
      <!-- Left Lens frame -->
      <path d="M15 12 L85 12 Q95 12 92 24 L82 48 Q78 54 68 54 L28 54 Q18 54 14 48 L8 24 Q5 12 15 12 Z" fill="url(#shades-lens)" stroke="#FFFFFF" stroke-width="2"/>
      <!-- Right Lens frame -->
      <path d="M185 12 L115 12 Q105 12 108 24 L118 48 Q122 54 132 54 L172 54 Q182 54 186 48 L192 24 Q195 12 185 12 Z" fill="url(#shades-lens)" stroke="#FFFFFF" stroke-width="2"/>
      <!-- Bridge -->
      <path d="M85 22 Q100 14 115 22" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Neon Frame Glow Trim -->
      <path d="M18 15 L82 15 Q88 15 86 24 L78 45 Q75 50 66 50 L34 50 Q25 50 22 45 L14 24 Q12 15 18 15 Z" fill="none" stroke="#F472B6" stroke-width="1.5" opacity="0.8"/>
      <path d="M182 15 L118 15 Q112 15 114 24 L122 45 Q125 50 134 50 L166 50 Q175 50 178 45 L186 24 Q188 15 182 15 Z" fill="none" stroke="#F472B6" stroke-width="1.5" opacity="0.8"/>
      <!-- Lens Reflections -->
      <path d="M22 20 Q50 16 78 20" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
      <path d="M122 20 Q150 16 178 20" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.75"/>
      <ellipse cx="26" cy="36" rx="2.5" ry="6" transform="rotate(-15, 26, 36)" fill="#FFFFFF" opacity="0.5"/>
      <ellipse cx="126" cy="36" rx="2.5" ry="6" transform="rotate(-15, 126, 36)" fill="#FFFFFF" opacity="0.5"/>
    </g>
    <defs>
      <linearGradient id="shades-lens" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FF007F" stop-opacity="0.85"/>
        <stop offset="50%" stop-color="#7B2CBF" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#00F0FF" stop-opacity="0.85"/>
      </linearGradient>
    </defs>
  </svg>`,

  dog: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150">
    <!-- Left Floppy Ear -->
    <g transform="translate(10, 10)">
      <path d="M20 50 C5 20, 50 5, 45 40 C40 65, 50 95, 30 105 C15 112, 10 85, 20 50 Z" fill="#854D0E" stroke="#451A03" stroke-width="2"/>
      <path d="M22 55 C12 35, 40 20, 36 43 C32 60, 42 80, 28 88 C18 92, 16 75, 22 55 Z" fill="#FDA4AF" opacity="0.85"/>
    </g>
    <!-- Right Floppy Ear -->
    <g transform="translate(135, 10)">
      <path d="M35 50 C50 20, 5 5, 10 40 C15 65, 5 95, 25 105 C40 112, 45 85, 35 50 Z" fill="#854D0E" stroke="#451A03" stroke-width="2"/>
      <path d="M33 55 C43 35, 15 20, 19 43 C23 60, 13 80, 27 88 C37 92, 39 75, 33 55 Z" fill="#FDA4AF" opacity="0.85"/>
    </g>
    <!-- Snout & Nose (Centered at y=100) -->
    <g transform="translate(100, 105)">
      <!-- Snout Mound -->
      <ellipse cx="0" cy="4" rx="26" ry="18" fill="#FAFAFA" stroke="#E4E4E7" stroke-width="2"/>
      <circle cx="-6" cy="6" r="1" fill="#D4D4D8"/>
      <circle cx="6" cy="6" r="1" fill="#D4D4D8"/>
      <!-- Cute Black Dog Nose -->
      <path d="M-12 -4 C-12 -4, 0 -10, 12 -4 C15 1, 9 9, 0 9 C-9 9, -15 1, -12 -4 Z" fill="#18181B"/>
      <!-- Specular Highlight on Nose -->
      <ellipse cx="-4" cy="-1" rx="3" ry="1.5" fill="#FFFFFF" opacity="0.6"/>
      <!-- Tongue sticking out -->
      <path d="M-6 10 C-6 10, -6 24, 0 24 C6 24, 6 10, 0 10 Z" fill="#F43F5E"/>
      <line x1="0" y1="4" x2="0" y2="17" stroke="#A1A1AA" stroke-width="1.5"/>
    </g>
  </svg>`,

  cat: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130">
    <!-- Left Pointy Cat Ear -->
    <g transform="translate(15, 10)">
      <path d="M30 45 L5 12 Q2 8 6 10 L45 35 Z" fill="#475569" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M28 40 L12 20 Q10 18 12 19 L38 32 Z" fill="#FDA4AF"/>
    </g>
    <!-- Right Pointy Cat Ear -->
    <g transform="translate(135, 10)">
      <path d="M20 45 L45 12 Q48 8 44 10 L5 35 Z" fill="#475569" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22 40 L38 20 Q40 18 38 19 L12 32 Z" fill="#FDA4AF"/>
    </g>
    <!-- Whiskers & Nose (Centered at y=85) -->
    <g transform="translate(100, 85)">
      <!-- Tiny Pink Nose -->
      <path d="M-6 -4 Q0 -9 6 -4 Q8 1 0 4 Q-8 1 -6 -4 Z" fill="#FB7185"/>
      <!-- Left Whiskers -->
      <line x1="-12" y1="0" x2="-52" y2="-8" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="-12" y1="2" x2="-56" y2="2" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="-12" y1="4" x2="-52" y2="12" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Right Whiskers -->
      <line x1="12" y1="0" x2="52" y2="-8" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="12" y1="2" x2="56" y2="2" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="12" y1="4" x2="52" y2="12" stroke="#F1F5F9" stroke-width="2.5" stroke-linecap="round"/>
    </g>
  </svg>`,

  'heart-crown': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 90">
    <filter id="glow-crown" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
    <!-- Glowing crown base arc -->
    <path d="M30 52 Q100 70 170 52" fill="none" stroke="#FFE4E6" stroke-width="3" stroke-dasharray="1 6" filter="url(#glow-crown)"/>
    
    <!-- Floating Glowing Hearts -->
    <!-- Left Heart -->
    <g transform="translate(42, 32) scale(0.85)">
      <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#glow-crown)"/>
    </g>
    <!-- Center Heart + Mini Crown -->
    <g transform="translate(100, 22) scale(1.15)">
      <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#glow-crown)"/>
      <text x="0" y="32" font-size="10" fill="#FFFFFF" text-anchor="middle">👑</text>
    </g>
    <!-- Right Heart -->
    <g transform="translate(158, 32) scale(0.85)">
      <path d="M12,5 C8,1.5 2,1.5 0,7 C-2,12 12,22 12,22 C12,22 26,12 24,7 C22,1.5 16,1.5 12,5 Z" fill="#FF007F" filter="url(#glow-crown)"/>
    </g>
    <!-- Little spark details -->
    <text x="76" y="18" font-size="12" fill="#FEF08A">✨</text>
    <text x="124" y="18" font-size="12" fill="#FEF08A">✨</text>
  </svg>`
};
