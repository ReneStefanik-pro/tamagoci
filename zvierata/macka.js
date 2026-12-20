/* ===== Zvieratko: Mačka =====
   Zapíše sa do globálneho objektu ZVIERATA (načítava ho index.html pred hra.js).
   Časti SVG s atribútom data-v zapína a vypína jadro hry podľa nálady. */
ZVIERATA.macka = {
  id: 'macka',
  nazov: 'Mačka',
  ikona: '🐱',
  typ: 'svg',

  // Rýchlosť klesania ukazovateľov (1 = základ); mačka sa viac špiní, ale menej sa nudí
  rychlost: { food: 1, happy: 0.9, clean: 1.1, energy: 0.9 },

  // Vlastné jedlá mačky (prepisujú predvolené): namiesto pochúťky je rybka
  mozn: {
    jedlo: [
      { id: 'm_granule', n: 'Granule', i: '🥣', e: { food: 20 }, cd: 0, t: 'Chrúmka granule.' },
      { id: 'm_konzerva', n: 'Konzerva', i: '🥫', e: { food: 40, happy: 5 }, cd: 60, t: 'Konzerva zmizla za chvíľu!' },
      { id: 'm_rybka', n: 'Rybka', i: '🐟', e: { food: 15, happy: 25 }, cd: 60, t: 'Rybku má najradšej!' },
      { id: 'm_mlieko', n: 'Mlieko', i: '🥛', e: { food: 10, happy: 5, health: -3 }, cd: 0, t: 'Vylízala misku.' }
    ]
  },

  // Vlastné hlášky podľa nálady
  hlasky: {
    happy: 'Mrnau! Je jej fajn.', neutral: 'Pokojne si vyhrieva labky.', hungry: 'Škvŕka jej v bruchu, chce rybku.',
    tired: 'Je unavená, zívla si.', dirty: 'Potrebuje sa umyť.', sad: 'Nudí sa, zahraj sa s ňou.',
    sleep: 'Spí zvinutá do klbka. Pssst.', sick: 'Je chorá. Podaj liek alebo zavolaj veterinára.'
  },

  // Nakreslená mačka; animácie (dych, chvost, žmurkanie, uši) sú priamo v SVG
  svg: `<svg viewBox="0 0 200 200" role="img" aria-label="Mačka">
  <style>
    /* Dýchanie tela */
    @keyframes mk-dych{50%{transform:scaleY(1.025)}}
    /* Vrtenie chvostom */
    @keyframes mk-chvost{50%{transform:rotate(7deg)}}
    /* Občasné žmurknutie */
    @keyframes mk-mrk{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
    /* Mykanie ucha */
    @keyframes mk-ucho{0%,88%,100%{transform:rotate(0)}92%{transform:rotate(-9deg)}96%{transform:rotate(4deg)}}
    .mk-telo{transform-origin:100px 186px;animation:mk-dych 3s ease-in-out infinite}
    .mk-chvost{transform-origin:146px 160px;animation:mk-chvost 2.4s ease-in-out infinite}
    .mk-oci{transform-box:fill-box;transform-origin:center;animation:mk-mrk 5s infinite}
    .mk-ucho{transform-origin:75px 70px;animation:mk-ucho 7s infinite}
    /* Spiaca alebo chorá mačka sa nevrtí chvostom */
    svg[data-mood=sleep] .mk-chvost,svg[data-mood=sick] .mk-chvost{animation:none}
  </style>
  <ellipse cx="100" cy="190" rx="50" ry="6" fill="#2B2340" opacity=".12"/>
  <g>
    <path class="mk-chvost" d="M146 160 C186 156 190 110 168 100" fill="none" stroke="#E0A060" stroke-width="13" stroke-linecap="round"/>
    <g class="mk-telo">
      <ellipse cx="100" cy="152" rx="46" ry="34" fill="#E0A060"/>
      <ellipse cx="100" cy="160" rx="26" ry="22" fill="#F6E3C8"/>
      <ellipse cx="78" cy="184" rx="13" ry="7" fill="#F6E3C8"/>
      <ellipse cx="122" cy="184" rx="13" ry="7" fill="#F6E3C8"/>
      <path d="M62 140q8 4 10 14M138 140q-8 4-10 14" stroke="#B9733A" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>
    <!-- Hlava -->
    <g class="mk-ucho"><polygon points="58,72 62,34 90,56" fill="#E0A060"/><polygon points="65,66 67,46 82,58" fill="#F2A9A0"/></g>
    <polygon points="142,72 138,34 110,56" fill="#E0A060"/>
    <polygon points="135,66 133,46 118,58" fill="#F2A9A0"/>
    <ellipse cx="100" cy="86" rx="46" ry="40" fill="#E0A060"/>
    <path d="M100 48v12M88 50l2 10M112 50l-2 10" stroke="#B9733A" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="102" rx="18" ry="13" fill="#F6E3C8"/>
    <path d="M95 94h10l-5 6z" fill="#D9707A"/>
    <path d="M60 98l-20-4M60 104l-20 4M140 98l20-4M140 104l20 4" stroke="#2B2340" stroke-width="1.5" opacity=".45" stroke-linecap="round"/>

    <!-- Oči (podľa nálady) -->
    <g data-v="e-open"><g class="mk-oci" fill="#2B2340"><circle cx="80" cy="82" r="7"/><circle cx="120" cy="82" r="7"/>
      <circle cx="82" cy="79" r="2.2" fill="#fff"/><circle cx="122" cy="79" r="2.2" fill="#fff"/></g></g>
    <path data-v="e-closed" d="M72 84q8 7 16 0M112 84q8 7 16 0" fill="none" stroke="#2B2340" stroke-width="3" stroke-linecap="round"/>
    <path data-v="e-sick" d="M73 76l14 14M87 76l-14 14M113 76l14 14M127 76l-14 14" stroke="#2B2340" stroke-width="3" stroke-linecap="round"/>

    <!-- Ústa (podľa nálady) -->
    <path data-v="m-smile" d="M90 106q5 7 10 0q5 7 10 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>
    <path data-v="m-flat" d="M92 108h16" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>
    <path data-v="m-sad" d="M90 112q5-6 10 0q5-6 10 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse data-v="m-open" cx="100" cy="111" rx="5" ry="6" fill="#7A3B45"/>
    <path data-v="m-sick" d="M90 109q4-3 7 0t7 0t6 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>

    <!-- Špina, obväz a efekty nálady -->
    <g data-v="dirt" fill="#7A5A3C" opacity=".55"><circle cx="78" cy="132" r="4"/><circle cx="120" cy="144" r="3"/><circle cx="86" cy="66" r="3"/><circle cx="128" cy="100" r="4"/></g>
    <g data-v="bandage" transform="rotate(-25 130 58)"><rect x="116" y="52" width="28" height="11" rx="3" fill="#F2E4C9" stroke="#B9733A"/><path d="M126 52v11M134 52v11" stroke="#B9733A"/></g>
    <g data-v="heart" fill="#D9707A" font-size="20"><text x="150" y="52">♥</text><text x="40" y="44" font-size="14">♥</text></g>
    <g data-v="zzz" fill="#2B2340" font-weight="700"><text x="146" y="56" font-size="22">Z</text><text x="162" y="38" font-size="16">z</text></g>
    <g data-v="fish"><circle cx="156" cy="46" r="20" fill="#fff" stroke="#B7C8D6"/><text x="144" y="54" font-size="22">🐟</text></g>
  </g>
</svg>`
};
