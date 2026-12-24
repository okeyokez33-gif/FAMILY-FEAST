(() => {
  "use strict";

  const intro = document.getElementById("motionIntro");
  const oldCanvas = document.getElementById("rider3D");

  if (!intro || !oldCanvas) {
    console.error("Family Feast intro elements were not found.");
    return;
  }

  // Replace the unreliable 3D canvas with a self-contained SVG scooter.
  const scene = document.createElement("div");
  scene.id = "rider3D";
  scene.className = "rider-3d";
  scene.setAttribute("role", "img");
  scene.setAttribute("aria-label", "Delivery rider driving a scooter");

  scene.innerHTML = `
    <svg viewBox="0 0 900 420" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bikeGreen" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#42c66a"/>
          <stop offset="1" stop-color="#08752e"/>
        </linearGradient>
        <linearGradient id="bikeOrange" x1="0" x2="1">
          <stop offset="0" stop-color="#ffbd67"/>
          <stop offset="1" stop-color="#e47d4a"/>
        </linearGradient>
      </defs>

      <g class="scooter-art">
        <!-- Wheels -->
        <circle cx="250" cy="330" r="65" fill="#111916" stroke="#c5d2c7" stroke-width="9"/>
        <circle cx="250" cy="330" r="15" fill="#b8c8c0"/>
        <circle cx="650" cy="330" r="65" fill="#111916" stroke="#c5d2c7" stroke-width="9"/>
        <circle cx="650" cy="330" r="15" fill="#b8c8c0"/>

        <g stroke="#9eafa3" stroke-width="5">
          <path d="M250 265V395 M185 330H315 M204 284L296 376 M296 284L204 376"/>
          <path d="M650 265V395 M585 330H715 M604 284L696 376 M696 284L604 376"/>
        </g>

        <!-- Scooter frame -->
        <path d="M250 330 L365 240 L520 245 L650 330"
          fill="none" stroke="#d4ded5" stroke-width="17" stroke-linecap="round"/>
        <path d="M365 240 L470 330 L250 330"
          fill="none" stroke="url(#bikeOrange)" stroke-width="19" stroke-linecap="round"/>
        <path d="M470 330 L650 330 L610 235"
          fill="none" stroke="url(#bikeGreen)" stroke-width="23" stroke-linecap="round"/>

        <!-- Body and seat -->
        <path d="M350 245 Q400 190 510 225 L555 270 L475 290 L360 278Z"
          fill="url(#bikeGreen)" stroke="#b9e5c3" stroke-width="5"/>
        <path d="M355 211 Q420 190 490 210"
          fill="none" stroke="#171d1a" stroke-width="20" stroke-linecap="round"/>
        <path d="M520 245 L600 245 L625 275 L550 285Z"
          fill="url(#bikeOrange)"/>

        <!-- Headlight and handlebar -->
        <path d="M610 235 L675 165 L735 165"
          stroke="#c4d2c8" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M715 165 L760 165"
          stroke="#171d1a" stroke-width="12" stroke-linecap="round"/>
        <circle cx="610" cy="238" r="19" fill="#ffe8a8" stroke="#fff4d4" stroke-width="5"/>

        <!-- Plain delivery box: no lettering -->
        <rect x="285" y="115" width="145" height="112" rx="13"
          fill="url(#bikeOrange)" stroke="#ffe0b5" stroke-width="6"/>
        <path d="M300 135 H415" stroke="#fff0d9" stroke-width="5" opacity=".65"/>

        <!-- Rider body -->
        <path d="M430 145 Q470 105 520 145 L560 220 L480 250 L420 205Z"
          fill="url(#bikeGreen)" stroke="#b9e5c3" stroke-width="5"/>
        <path d="M455 190 L555 190 L610 165"
          stroke="#925b3d" stroke-width="24" fill="none" stroke-linecap="round"/>
        <path d="M475 205 L550 215 L620 170"
          stroke="#e5a16f" stroke-width="17" fill="none" stroke-linecap="round"/>

        <!-- Rider legs -->
        <path d="M465 225 L425 300 L505 315"
          stroke="#202a23" stroke-width="27" fill="none" stroke-linecap="round"/>
        <path d="M510 235 L555 300 L610 305"
          stroke="#202a23" stroke-width="27" fill="none" stroke-linecap="round"/>

        <!-- Rider head and helmet -->
        <circle cx="465" cy="100" r="39" fill="#925b3d"/>
        <path d="M423 99 Q420 37 475 42 Q525 48 509 105 L490 86 L438 87Z"
          fill="#ff9a32" stroke="#ffd49d" stroke-width="6"/>
        <path d="M447 110 Q470 125 495 108"
          stroke="#171d1a" stroke-width="8" fill="none" stroke-linecap="round"/>

        <!-- Ground glow -->
        <ellipse cx="450" cy="405" rx="330" ry="12" fill="#e4b45d" opacity=".22"/>
      </g>
    </svg>
  `;

  oldCanvas.replaceWith(scene);

  function playIntro() {
    intro.classList.remove("finished", "is-playing");

    // Restart the CSS animation cleanly.
    void intro.offsetWidth;
    intro.classList.add("is-playing");

    window.clearTimeout(window.familyFeastIntroTimer);

    window.familyFeastIntroTimer = window.setTimeout(() => {
      intro.classList.add("finished");
      intro.classList.remove("is-playing");
    }, 7600);
  }

  window.playFamilyFeastIntro = playIntro;

  // Play on the first page visit.
  playIntro();
})();
