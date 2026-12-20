/* ---------- ícones (um conjunto só, no mesmo traço das abas) ---------- */
const ICONS={
  play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  playc:'<circle cx="12" cy="12" r="9"/><path d="M10 8.6v6.8l5.6-3.4z" fill="currentColor"/>',
  timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/>',
  x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  up:'<path d="M6 14.5l6-6 6 6"/>',
  down:'<path d="M6 9.5l6 6 6-6"/>',
  left:'<path d="M14.5 6l-6 6 6 6"/>',
  right:'<path d="M9.5 6l6 6-6 6"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  minus:'<path d="M6 12h12"/>',
  plus:'<path d="M12 6v12M6 12h12"/>',
  share:'<path d="M12 3.5v11M7.5 8L12 3.5 16.5 8M5 13.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-5.5"/>',
  food:'<path d="M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M7 6.5h4M17 3c-2.2 1.8-2.6 6.2 0 8.5V21"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.5H5.5a2.5 2.5 0 0 0 2.6 3.6M16 5.5h2.5a2.5 2.5 0 0 1-2.6 3.6M12 13v3.5M8.5 20.5h7M10 16.5h4v4h-4z"/>',
  trend:'<path d="M4 16.5l5-5 3.5 3.5L20 7.5M14.5 7.5H20V13"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/>'
};
function icon(name,cls){return '<svg class="i'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[name]||"")+'</svg>';}

