// Control panel icon renderer: uses base64 thumbnails (TH) with inline SVG fallbacks.
window.PanelIcons = (() => {
  const FALLBACK_SVG = {
    pool: '<ellipse cx="30" cy="31" rx="25" ry="6" fill="#8FBBD0"/><path d="M12 29q10-4 20-2" fill="none" stroke="#E8F5FA" stroke-width="1.6" stroke-linecap="round"/>',
    sun: '<path d="M8 4h12l22 34H20zM26 4h7l20 34h-8z" fill="#F0CF85" opacity=".75"/><ellipse cx="35" cy="39" rx="22" ry="3" fill="#E8BE62"/>',
    rain: '<path d="M4 38Q8 12 30 10T56 38z" fill="#A9BECB" opacity=".55"/><path d="M12 38v-4m7 4v-7m8 7v-5m7 5v-8m8 8v-4m7 4v-6" stroke="#5F8299" stroke-width="1.8" stroke-linecap="round"/>',
    snow: '<path d="M3 38q9-11 20-7t17-3 17 10z" fill="#E4EDF2" stroke="#9DB2BF"/><circle cx="17" cy="14" r="2" fill="#9DB2BF"/><circle cx="33" cy="8" r="2" fill="#9DB2BF"/><circle cx="45" cy="18" r="2" fill="#9DB2BF"/>',
    man: '<circle cx="30" cy="31" r="11" fill="#F4F8FA" stroke="#8DA5B3"/><circle cx="30" cy="14" r="7.5" fill="#F4F8FA" stroke="#8DA5B3"/><circle cx="28" cy="13" r="1" fill="#333"/><circle cx="32.5" cy="13" r="1" fill="#333"/><path d="M31 15l7 1.5-7 .8z" fill="#B98A40"/>',
    fire: '<path d="M30 40c-11 0-14-8-10-16 2 3 4 4 5 3-1-9 4-15 9-20 0 8 9 12 9 22 0 7-5 11-13 11z" fill="#E4713A"/><path d="M31 40c-6 0-7-5-4-10 2 3 3 1 4-4 4 4 6 7 5 10s-2 4-5 4z" fill="#F6C158"/>',
    butt: '<path d="M12 33l30-9 2 6-30 9z" fill="#F4EFE4" stroke="#7B6A55"/><path d="M12 33l10-3 2 6-10 3z" fill="#CF9550" stroke="#7B6A55"/><path d="M42 24l4-1 2 6-4 1z" fill="#E0592E"/><path d="M48 20q5-5 0-9t2-9" stroke="#9A948A" fill="none"/>',
    leaf: '<path d="M30 40l1-9-12 3 3-6-11-6 8-2-3-10 9 5 5-12 5 12 9-5-3 10 8 2-11 6 3 6-11-3z" fill="#D2602C" stroke="#8E3A18"/>',
    grass: '<path d="M8 40q2-14-3-22m9 22q0-18 5-28m2 28q1-14-2-20m8 20q0-20 6-30m1 30q2-12 7-20m-2 20q3-9 10-13" stroke="#6E9A48" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    text: '<path d="M14 12h32M30 12v24" stroke="#75557F" stroke-width="3"/>',
  };

  function renderIcon(k) {
    if (window.TH && window.TH[k]) return `<img src="${window.TH[k]}" alt="">`;
    return `<svg viewBox="0 0 60 45" aria-hidden="true">${FALLBACK_SVG[k] || ''}</svg>`;
  }

  return { renderIcon };
})();
