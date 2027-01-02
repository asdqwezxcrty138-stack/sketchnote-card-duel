// Bespoke hand-drawn sketchnote SVG icons matching the introductory video aesthetic:
// #1E1E22 fineliner ink outlines, #D6D6DC cool-grey alcohol marker shadows, #FFCD28 golden-yellow highlights!

export function getIconSvg(name, size = 28) {
  const s = `width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-icon"`;
  const icons = {
    sword: `<svg ${s}>
      <path d="M11 29 L29 11" stroke="#FFCD28" stroke-width="6.5" stroke-linecap="round" opacity="0.65"/>
      <path d="M29.5 8.5 L31.5 10.5 L18 24.5 L15.5 22 L29.5 8.5 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M13 19.5 L20.5 27" stroke="#1E1E22" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M14.5 25.5 L9.5 30.5" stroke="#1E1E22" stroke-width="3" stroke-linecap="round"/>
      <circle cx="8.8" cy="31.2" r="2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.6"/>
    </svg>`,
    fire: `<svg ${s}>
      <path d="M20 7 C25 13 30 18 28.5 26 C27.5 31 23.5 33.5 20 33.5 C15.5 33.5 11.5 30 11.5 25 C11.5 19.5 15.5 16 17 12.5 C17.8 14.8 19.5 15.5 20 7 Z" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 18 C22.5 21 24 23.5 23.2 27 C22.6 29.3 21.2 30.5 20 30.5 C18 30.5 16.6 28.8 16.8 26.2 C17 23.5 18.8 21.2 20 18 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`,
    water: `<svg ${s}>
      <path d="M20 7 C20 7 29.5 18.5 29.5 24.8 C29.5 30 25.3 33.5 20 33.5 C14.7 33.5 10.5 30 10.5 24.8 C10.5 18.5 20 7 20 7 Z" fill="#E6F1FA" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M15.5 25.5 C15.8 28.2 17.8 29.8 20.4 29.8" stroke="#1E1E22" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M23.5 21 C25 23.5 25 26.8 23.2 28.5" stroke="#FFCD28" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
    </svg>`,
    lightning: `<svg ${s}>
      <path d="M23 6 L12 21.5 H20 L17 34 L29 18 H21 L23 6 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
    </svg>`,
    shield: `<svg ${s}>
      <path d="M20 7 L31 11.5 V20.5 C31 27.5 26 31.8 20 34 C14 31.8 9 27.5 9 20.5 V11.5 L20 7 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 10.5 L28 13.8 V20 C28 25.2 24.4 28.6 20 30.4 V10.5 Z" fill="#FBFAF6" opacity="0.7"/>
      <path d="M20 8 V33" stroke="#1E1E22" stroke-width="1.5" stroke-dasharray="3 2.5"/>
    </svg>`,
    dodge: `<svg ${s}>
      <path d="M7 15 H25 C28 15 29.5 13.2 29.5 11.5 C29.5 9.8 28 8.5 26 8.5 C24.3 8.5 23.2 9.6 23 11" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M9 21.5 H31 C33.5 21.5 34.5 23 34.5 24.5 C34.5 26.2 33 27.5 31 27.5 C29.5 27.5 28.5 26.5 28.2 25.3" stroke="#FFCD28" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <path d="M9 21.5 H31 C33.5 21.5 34.5 23 34.5 24.5 C34.5 26.2 33 27.5 31 27.5" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M12 28 H22" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    element_shield: `<svg ${s}>
      <polygon points="20,6 31,13 29,27 20,34 11,27 9,13" fill="#FFCD28" fill-opacity="0.35" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <polygon points="20,11 26.5,15.5 25,24.5 20,28.8 15,24.5 13.5,15.5" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
    </svg>`,
    heal: `<svg ${s}>
      <path d="M20 32.5 C12 26.5 8.5 22 8.5 16.5 C8.5 12.2 11.8 9.2 15.5 9.2 C17.8 9.2 19.3 10.6 20 12.2 C20.7 10.6 22.2 9.2 24.5 9.2 C28.2 9.2 31.5 12.2 31.5 16.5 C31.5 22 28 26.5 20 32.5 Z" fill="#E7F4EC" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 15.5 V24.5 M15.5 20 H24.5" stroke="#1E1E22" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    armor_break: `<svg ${s}>
      <path d="M20 7 L30.5 11.5 V20.5 C30.5 27 25.8 31.5 20 33.8 C14.2 31.5 9.5 27 9.5 20.5 V11.5 L20 7 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M22.5 9.5 L17.5 18 L22.5 21.5 L16.5 31" stroke="#FFCD28" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M22.5 9.5 L17.5 18 L22.5 21.5 L16.5 31" stroke="#1E1E22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    shackle: `<svg ${s}>
      <rect x="11" y="18" width="18" height="14" rx="3" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M14.5 18 V13.5 C14.5 10.2 17 8 20 8 C23 8 25.5 10.2 25.5 13.5 V18" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="20" cy="24" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <path d="M20 26.2 V28.8" stroke="#1E1E22" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    purify: `<svg ${s}>
      <path d="M20 6 L23 16.5 L33.5 20 L23 23.5 L20 34 L17 23.5 L6.5 20 L17 16.5 Z" fill="#FFCD28" fill-opacity="0.6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="30" cy="10" r="2" fill="#1E1E22"/>
      <circle cx="10" cy="30" r="1.6" fill="#1E1E22"/>
    </svg>`,
    moon: `<svg ${s}>
      <path d="M25.5 9.5 C18.5 10 13.5 15.5 14 22.5 C14.5 29 20 33 27 31.8 C22.8 34.5 16.2 34 12 29.8 C7.5 25.2 7.5 17.5 12 12.5 C15.8 8.4 21.2 7.5 25.5 9.5 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M28 13 L29.2 16 L32 17 L29.2 18 L28 21 L26.8 18 L24 17 L26.8 16 Z" fill="#1E1E22"/>
    </svg>`,
    nightfall: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <path d="M24 11 C18.5 12 15 16.8 15.5 22 C16 26.8 20.2 29.8 25.2 29 C21.8 31.2 16.5 30.8 13.2 27.5 C9.8 24 9.8 17.8 13.2 14 C16 10.8 20.5 10 24 11 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
    </svg>`,
    moon_enhance: `<svg ${s}>
      <circle cx="20" cy="20" r="9.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <path d="M20 5 V9 M20 31 V35 M5 20 H9 M31 20 H35 M10 10 L13 13 M27 27 L30 30 M30 10 L27 13 M13 27 L10 30" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    eclipse_codex: `<svg ${s}>
      <circle cx="20" cy="20" r="12" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <circle cx="22.5" cy="19.5" r="9.2" fill="#1E1E22"/>
      <path d="M8 31 L14 25 M32 9 L26 15" stroke="#FFCD28" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    scales: `<svg ${s}>
      <path d="M20 8 V32 M13 32 H27" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M10 14 H30" stroke="#FFCD28" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <path d="M10 14 H30" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
      <path d="M10 14 L7 23 H13 Z M30 14 L27 23 H33 Z" fill="#D6D6DC" stroke="#1E1E22" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    discern: `<svg ${s}>
      <path d="M6 20 C10 12.5 15 10.5 20 10.5 C25 10.5 30 12.5 34 20 C30 27.5 25 29.5 20 29.5 C15 29.5 10 27.5 6 20 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="20" cy="20" r="5.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <circle cx="20" cy="20" r="2" fill="#1E1E22"/>
    </svg>`,
    divine_smite: `<svg ${s}>
      <path d="M14 6 L26 6 L20 17 H28 L14 34 L18 21 H11 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
    guilty: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M14 14 L26 26 M26 14 L14 26" stroke="#C84B31" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
    innocent: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#E7F4EC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M13 20.5 L18 25.5 L27.5 15" stroke="#3B7A57" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    abstain: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FFCD28" fill-opacity="0.45" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M13 20 H27" stroke="#1E1E22" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    star: `<svg ${s}>
      <path d="M10 28 L17 15 L25 21 L31 10" stroke="#1E1E22" stroke-width="1.8" stroke-dasharray="3 2.5"/>
      <circle cx="10" cy="28" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="17" cy="15" r="3.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="25" cy="21" r="2.8" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="31" cy="10" r="3.8" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.8"/>
    </svg>`,
    hourglass: `<svg ${s}>
      <path d="M11 8 H29 M11 32 H29" stroke="#1E1E22" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M13 8 C13 15 20 18.5 20 20 C20 21.5 13 25 13 32 H27 C27 25 20 21.5 20 20 C20 18.5 27 15 27 8 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 12 H24 L20 17 Z M15 30 H25 L20 24 Z" fill="#FFCD28"/>
    </svg>`,
    time_flaw: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#E6F1FA" stroke="#1E1E22" stroke-width="2"/>
      <path d="M20 12 V20 L26 23" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M9 11 L31 29" stroke="#FFCD28" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <path d="M9 11 L31 29" stroke="#C84B31" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    halohands: `<svg ${s}>
      <ellipse cx="20" cy="11" rx="9" ry="3.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9"/>
      <path d="M11 22 C11 28 15 32 20 32 C25 32 29 28 29 22" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M11 22 L8 15 L14 19 M29 22 L32 15 L26 19" fill="#FCEAE6" stroke="#1E1E22" stroke-width="1.9" stroke-linejoin="round"/>
    </svg>`,
    invincible: `<svg ${s}>
      <path d="M20 6 L32 11 V21 C32 28.5 26.5 32.5 20 35 C13.5 32.5 8 28.5 8 21 V11 L20 6 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M20 12 L22.2 17.8 L28 20 L22.2 22.2 L20 28 L17.8 22.2 L12 20 L17.8 17.8 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.7" stroke-linejoin="round"/>
    </svg>`,
    dream: `<svg ${s}>
      <path d="M10 26 C7 26 6 22 8.5 20 C8 15.5 12 12 16.8 13 C19.2 9.5 25.5 9.8 27.5 14 C31.5 14.5 33.5 18 32 21.8 C33.5 24.8 31 27.5 27.5 27.5 H11.5 C10.8 27.5 10.3 26.8 10 26 Z" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M14 21 C15.2 22.5 17 22.5 18.2 21 M22 21 C23.2 22.5 25 22.5 26.2 21" stroke="#1E1E22" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M26 7 H31 L26 12 H31" stroke="#FFCD28" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 7 H31 L26 12 H31" stroke="#1E1E22" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    dream_hide: `<svg ${s}>
      <rect x="8" y="13" width="24" height="19" rx="4" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M8 20 H32" stroke="#1E1E22" stroke-width="1.8" stroke-dasharray="3 2"/>
      <circle cx="15.5" cy="17" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="24.5" cy="17" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <text x="17" y="30" font-size="11" font-weight="700" fill="#1E1E22">?</text>
    </svg>`,
    dream_wake: `<svg ${s}>
      <circle cx="20" cy="21" r="10.5" fill="#FFCD28" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 6 V9 M9 10 L11.5 12.5 M31 10 L28.5 12.5" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M13 21 C15.5 17 24.5 17 27 21 C24.5 25 15.5 25 13 21 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="1.8"/>
      <circle cx="20" cy="21" r="2.4" fill="#C84B31"/>
    </svg>`,
    dream_big_heal: `<svg ${s}>
      <path d="M20 33.5 C11.5 27 7.5 22 7.5 16 C7.5 11.5 11 8.5 15 8.5 C17.5 8.5 19.2 10 20 11.8 C20.8 10 22.5 8.5 25 8.5 C29 8.5 32.5 11.5 32.5 16 C32.5 22 28.5 27 20 33.5 Z" fill="#FFCD28" fill-opacity="0.65" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M20 14 V25 M14.5 19.5 H25.5" stroke="#3B7A57" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,
    dream_nuke: `<svg ${s}>
      <path d="M10 18 C10 11 14.5 7 20 7 C25.5 7 30 11 30 18 C30 21 26.5 22 23.5 22 H16.5 C13.5 22 10 21 10 18 Z" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M16.5 22 L15 32 H25 L23.5 22" fill="#EBF5E6" stroke="#1E1E22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 32 H30" stroke="#1E1E22" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="20" cy="14" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
    </svg>`,
    dream_sleep: `<svg ${s}>
      <circle cx="20" cy="20" r="12" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 20 C20 16.5 24 16.5 24 20 C24 24.5 16 25 15 20 C14 14 23 12 26.5 16" stroke="#5A467A" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <path d="M27 7 H33 L27 13 H33" stroke="#1E1E22" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    otherworld: `<svg ${s}>
      <path d="M20 6 L33 20 L20 34 L7 20 Z" fill="#EFEBF7" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M12 20 C15 15 25 15 28 20 C25 25 15 25 12 20 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9" stroke-linejoin="round"/>
      <ellipse cx="20" cy="20" rx="2.2" ry="4.2" fill="#1E1E22"/>
      <path d="M8 9 L12 13 M32 9 L28 13 M8 31 L12 27 M32 31 L28 27" stroke="#5A467A" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    pollution_spread: `<svg ${s}>
      <circle cx="20" cy="21" r="11" fill="#EBF5E6" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="15" cy="18" r="2.8" fill="#5A467A" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="25" cy="18" r="2.4" fill="#4E7A3B" stroke="#1E1E22" stroke-width="1.5"/>
      <circle cx="20" cy="25" r="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.5"/>
      <path d="M20 6 V10 M11 9 L14 12 M29 9 L26 12" stroke="#4E7A3B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    end_is_near: `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="#FCEAE6" stroke="#1E1E22" stroke-width="2.1"/>
      <path d="M20 9 L17 20 L23 20 L19 31" stroke="#FFCD28" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 9 L17 20 L23 20 L19 31" stroke="#C84B31" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10 13 L14 16 M30 27 L26 24" stroke="#1E1E22" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    finance: `<svg ${s}>
      <circle cx="20" cy="20" r="13" fill="#FFCD28" fill-opacity="0.78" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="20" cy="20" r="9.5" fill="#FFFDF4" stroke="#1E1E22" stroke-width="1.5" stroke-dasharray="3 2"/>
      <path d="M20 11 V29 M23.5 14.5 C23.5 13 21.8 12.2 20 12.2 C18 12.2 16.6 13.2 16.6 14.8 C16.6 16.5 18 17.2 20 17.8 C22 18.4 23.6 19.2 23.6 21.2 C23.6 23 22 24.2 19.8 24.2 C17.8 24.2 16.4 23.2 16.2 21.6" stroke="#1E1E22" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
    magic: `<svg ${s}>
      <path d="M12 24 L14.5 10 H25.5 L28 24 Z" fill="#2D2B36" stroke="#1E1E22" stroke-width="2.1" stroke-linejoin="round"/>
      <path d="M13 20 H27" stroke="#FFCD28" stroke-width="3.6"/>
      <ellipse cx="20" cy="25" rx="13.5" ry="3.5" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <path d="M9 12 L10.5 14.5 L13 15.5 L10.5 16.5 L9 19 L7.5 16.5 L5 15.5 L7.5 14.5 Z" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.1"/>
      <circle cx="31.5" cy="12" r="2.2" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.3"/>
    </svg>`,
    cards: `<svg ${s}>
      <rect x="8" y="10" width="15" height="21" rx="2.5" transform="rotate(-8 8 10)" fill="#D6D6DC" stroke="#1E1E22" stroke-width="2"/>
      <rect x="16" y="9" width="15" height="21" rx="2.5" transform="rotate(6 16 9)" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
      <text x="20" y="24" font-size="11" font-weight="700" fill="#1E1E22">?</text>
    </svg>`,
    eye: `<svg ${s}>
      <path d="M5 20 C9.5 12 14.5 10 20 10 C25.5 10 30.5 12 35 20 C30.5 28 25.5 30 20 30 C14.5 30 9.5 28 5 20 Z" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2.1"/>
      <circle cx="20" cy="20" r="5" fill="#FFCD28" stroke="#1E1E22" stroke-width="1.9"/>
      <circle cx="20" cy="20" r="1.9" fill="#1E1E22"/>
    </svg>`,
    playerLeft: `<svg width="${size}" height="${size}" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="18" r="11" fill="#E5E5EA" stroke="#1E1E22" stroke-width="2.3"/>
      <circle cx="25" cy="17" r="1.5" fill="#1E1E22"/><circle cx="29" cy="17" r="1.5" fill="#1E1E22"/>
      <path d="M8 48 C10 35 16 32 23 32 C30 32 35 36 37 47" stroke="#1E1E22" stroke-width="2.3" stroke-linecap="round"/>
      <rect x="36" y="25" width="13" height="19" rx="3" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2"/>
      <rect x="42" y="27" width="13" height="19" rx="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
    </svg>`,
    playerRight: `<svg width="${size}" height="${size}" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="42" cy="18" r="11" fill="#E5E5EA" stroke="#1E1E22" stroke-width="2.3"/>
      <circle cx="35" cy="17" r="1.5" fill="#1E1E22"/><circle cx="39" cy="17" r="1.5" fill="#1E1E22"/>
      <path d="M56 48 C54 35 48 32 41 32 C34 32 29 36 27 47" stroke="#1E1E22" stroke-width="2.3" stroke-linecap="round"/>
      <rect x="15" y="25" width="13" height="19" rx="3" fill="#FBFAF6" stroke="#1E1E22" stroke-width="2"/>
      <rect x="9" y="27" width="13" height="19" rx="3" fill="#FFCD28" stroke="#1E1E22" stroke-width="2"/>
    </svg>`,
  };
  return icons[name] || icons.cards;
}
