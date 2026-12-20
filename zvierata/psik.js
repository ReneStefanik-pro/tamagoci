/* ===== Zvieratko: Psík =====
   Zapíše sa do globálneho objektu ZVIERATA (načítava ho index.html pred hra.js).
   Časti SVG s atribútom data-v zapína a vypína jadro hry podľa nálady. */
ZVIERATA.psik = {
  id: 'psik',
  nazov: 'Psík',
  ikona: '🐶',
  typ: 'svg',

  // Rýchlosť klesania ukazovateľov (1 = základ): psík sa rýchlo nudí a viac sa špiní
  rychlost: { food: 1.1, happy: 1.4, clean: 1.2, energy: 1.1 },

  // Vlastné možnosti psíka (prepisujú predvolené); id majú predponu p_ kvôli ukladaniu cooldownov
  mozn: {
    jedlo: [
      { id: 'p_granule', n: 'Granule', i: '🥣', e: { food: 20 }, cd: 0, t: 'Chrúmka granule.' },
      { id: 'p_konzerva', n: 'Konzerva', i: '🥫', e: { food: 40, happy: 5 }, cd: 60, t: 'Konzerva zmizla za chvíľu!' },
      { id: 'p_kost', n: 'Kosť', i: '🦴', e: { food: 15, happy: 20 }, cd: 60, t: 'Hryzie kosť a vrtí chvostom.' },
      { id: 'p_pamlsok', n: 'Pamlsok na tréning', i: '🍪', e: { food: 8, happy: 12 }, cd: 0, t: 'Sadol si a dostal odmenu!' },
      { id: 'p_parok', n: 'Párok', i: '🌭', e: { food: 30, happy: 25 }, cd: 1440, t: 'Párok zmizol na jedno hltnutie!' }
    ],
    hra: [
      { id: 'p_loptecka', n: 'Loptička', i: '🎾', e: { happy: 25, energy: -15, clean: -5 }, cd: 0, min: { energy: 15 }, t: 'Pribehol s loptičkou späť!' },
      { id: 'p_aport', n: 'Aport s palicou', i: '🪵', e: { happy: 30, energy: -18, clean: -8 }, cd: 0, min: { energy: 18 }, t: 'Aport! Palicu priniesol hneď.' },
      { id: 'p_frisbee', n: 'Frisbee', i: '🥏', e: { happy: 40, energy: -28 }, cd: 60, min: { energy: 28 }, t: 'Chytil frisbee vo vzduchu!' },
      { id: 'p_lano', n: 'Preťahovanie lanom', i: '🪢', e: { happy: 35, energy: -22 }, cd: 60, min: { energy: 22 }, t: 'Zavrčal a lano nepustil.' },
      { id: 'p_prechadzka', n: 'Prechádzka', i: '🌳', e: { happy: 45, energy: -25, clean: -10 }, cd: 1440, min: { energy: 25 }, t: 'Čuchal po celom parku!' },
      { id: 'p_hladkanie', n: 'Hladkanie', i: '❤️', e: { happy: 8 }, cd: 0, anim: 'mazlenie', t: 'Obrátil sa na chrbát, chce drbať brucho.' }
    ],
    umyt: [
      { id: 'p_spongia', n: 'Špongia', i: '🧽', e: { clean: 40, happy: -5 }, cd: 0, ef: '🫧', t: 'Je čistý, ale nie je nadšený.' },
      { id: 'p_kefa', n: 'Kefovanie', i: '🪮', e: { clean: 25, happy: 10 }, cd: 60, ef: '✨', t: 'Kefovanie si užíva.' },
      { id: 'p_sampon', n: 'Šampón', i: '🧴', e: { clean: 50, happy: -8 }, cd: 60, ef: '🫧', t: 'Je celý v pene a trasie sa.' },
      { id: 'p_bazen', n: 'Kúpanie v bazéne', i: '🏊', e: { clean: 70, happy: 15 }, cd: 1440, ef: '💦', t: 'Šplechol do vody a čľapká!' }
    ]
  },

  // Vlastné hlášky podľa nálady
  hlasky: {
    happy: 'Haf! Je šťastný a vrtí chvostom.', neutral: 'Pokojne leží a sleduje ťa.', hungry: 'Škvŕka mu v bruchu, chce kosť.',
    tired: 'Je unavený, zívol si.', dirty: 'Je celý od blata, treba ho umyť.', sad: 'Nudí sa, vezmi ho von.',
    sleep: 'Chrápe a nohami naháňa sny. Pssst.', sick: 'Je chorý. Podaj liek alebo zavolaj veterinára.'
  },

  // Nakreslený psík; animácie (dych, chvost, žmurkanie, uši, jazyk) sú priamo v SVG
  svg: `<svg viewBox="0 0 200 200" role="img" aria-label="Psík">
  <style>
    /* Dýchanie tela */
    @keyframes pk-dych{50%{transform:scaleY(1.025)}}
    /* Vrtenie chvostom (rýchlosť sa mení podľa nálady) */
    @keyframes pk-chvost{50%{transform:rotate(-16deg)}}
    /* Občasné žmurknutie */
    @keyframes pk-mrk{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
    /* Mykanie uchom */
    @keyframes pk-ucho{0%,85%,100%{transform:rotate(0)}90%{transform:rotate(-8deg)}95%{transform:rotate(3deg)}}
    /* Funenie jazykom */
    @keyframes pk-dys{50%{transform:scaleY(1.25)}}
    .pk-telo{transform-origin:100px 186px;animation:pk-dych 3s ease-in-out infinite}
    .pk-chvost{transform-origin:144px 166px;animation:pk-chvost 1.4s ease-in-out infinite}
    .pk-hlava{transform-origin:100px 124px}
    .pk-oci{transform-box:fill-box;transform-origin:center;animation:pk-mrk 5s infinite}
    .pk-uL{transform-origin:62px 58px;animation:pk-ucho 8s infinite}
    .pk-uR{transform-origin:138px 58px}
    .pk-jazyk{transform-box:fill-box;transform-origin:50% 0;animation:pk-dys .5s ease-in-out infinite}
    /* Šťastný psík vrtí chvostom rýchlo */
    svg[data-mood=happy] .pk-chvost{animation-duration:.35s}
    /* Smutný psík má chvost zvesený, chorý a spiaci sa nevrtí */
    svg[data-mood=sad] .pk-chvost,svg[data-mood=sick] .pk-chvost,svg[data-mood=sleep] .pk-chvost,svg[data-mood=tired] .pk-chvost{animation:none}
    svg[data-mood=sad] .pk-chvost{transform:rotate(25deg)}
    /* Ovisnuté uši a hlava pri chorobe alebo smútku, naklonená hlava pri spánku */
    svg[data-mood=sick] .pk-uL{transform:rotate(14deg);animation:none}
    svg[data-mood=sick] .pk-uR{transform:rotate(-14deg)}
    svg[data-mood=sick] .pk-hlava,svg[data-mood=sad] .pk-hlava{transform:translateY(6px)}
    svg[data-mood=sleep] .pk-hlava{transform:translateY(4px) rotate(-6deg)}
  </style>
  <ellipse cx="100" cy="190" rx="50" ry="6" fill="#2B2340" opacity=".12"/>
  <g>
    <path class="pk-chvost" d="M144 166 C172 160 178 132 166 120" fill="none" stroke="#8B5A2B" stroke-width="12" stroke-linecap="round"/>
    <g class="pk-telo">
      <ellipse cx="100" cy="152" rx="44" ry="34" fill="#A9703A"/>
      <ellipse cx="100" cy="160" rx="24" ry="22" fill="#FFF4E4"/>
      <ellipse cx="78" cy="184" rx="13" ry="7" fill="#FFF4E4"/>
      <ellipse cx="122" cy="184" rx="13" ry="7" fill="#FFF4E4"/>
    </g>
    <!-- Hlava -->
    <g class="pk-hlava">
      <path class="pk-uL" d="M60 56C36 52 28 90 40 104C52 108 62 90 62 70Z" fill="#6B4423"/>
      <path class="pk-uR" d="M140 56C164 52 172 90 160 104C148 108 138 90 138 70Z" fill="#6B4423"/>
      <ellipse cx="100" cy="84" rx="44" ry="40" fill="#A9703A"/>
      <path d="M100 46C92 60 92 78 96 90L104 90C108 78 108 60 100 46Z" fill="#FFF4E4"/>
      <ellipse cx="100" cy="102" rx="22" ry="16" fill="#FFF4E4"/>
      <ellipse cx="100" cy="95" rx="8" ry="6" fill="#2B2340"/>
      <ellipse cx="98" cy="93" rx="2.5" ry="1.5" fill="#fff" opacity=".7"/>

      <!-- Oči (podľa nálady) -->
      <g data-v="e-open"><g class="pk-oci" fill="#2B2340"><circle cx="82" cy="80" r="6.5"/><circle cx="118" cy="80" r="6.5"/>
        <circle cx="84" cy="77.5" r="2" fill="#fff"/><circle cx="120" cy="77.5" r="2" fill="#fff"/></g></g>
      <path data-v="e-closed" d="M74 82q8 7 16 0M110 82q8 7 16 0" fill="none" stroke="#2B2340" stroke-width="3" stroke-linecap="round"/>
      <path data-v="e-sick" d="M75 74l13 13M88 74l-13 13M112 74l13 13M125 74l-13 13" stroke="#2B2340" stroke-width="3" stroke-linecap="round"/>

      <!-- Ústa (podľa nálady) -->
      <g data-v="m-smile"><path d="M100 101v5M88 106q6 7 12 0q6 7 12 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>
        <path class="pk-jazyk" d="M95 111h10v8q-5 5-10 0z" fill="#E7788A"/></g>
      <path data-v="m-flat" d="M100 101v5M91 108h18" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path data-v="m-sad" d="M100 101v5M90 114q10-8 20 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse data-v="m-open" cx="100" cy="112" rx="7" ry="7" fill="#7A3B45"/>
      <g data-v="m-sick"><path d="M100 101v5M90 110q4-3 7 0t7 0t6 0" fill="none" stroke="#2B2340" stroke-width="2.5" stroke-linecap="round"/></g>
    </g>

    <!-- Blato, obväz s teplomerom a efekty nálady -->
    <g data-v="dirt" fill="#5A3E26" opacity=".55"><circle cx="76" cy="134" r="5"/><circle cx="122" cy="146" r="4"/><circle cx="84" cy="66" r="3"/><circle cx="130" cy="100" r="4"/><circle cx="64" cy="160" r="3"/></g>
    <g data-v="bandage"><g transform="rotate(-25 130 58)"><rect x="116" y="52" width="28" height="11" rx="3" fill="#F2E4C9" stroke="#B9733A"/><path d="M126 52v11M134 52v11" stroke="#B9733A"/></g>
      <g transform="rotate(14 106 112)"><rect x="104" y="110" width="30" height="5" rx="2.5" fill="#fff" stroke="#B7C8D6"/><circle cx="133" cy="112.5" r="3" fill="#C4505F"/></g></g>
    <g data-v="heart" fill="#D9707A" font-size="20"><text x="150" y="52">♥</text><text x="40" y="44" font-size="14">♥</text></g>
    <g data-v="zzz" fill="#2B2340" font-weight="700"><text x="146" y="56" font-size="22">Z</text><text x="162" y="38" font-size="16">z</text></g>
    <g data-v="fish"><circle cx="156" cy="46" r="20" fill="#fff" stroke="#B7C8D6"/><text x="144" y="54" font-size="22">🦴</text></g>
  </g>
</svg>`
};
