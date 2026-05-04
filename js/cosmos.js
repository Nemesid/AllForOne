// js/cosmos.js

document.addEventListener('DOMContentLoaded', () => {
  const bg = document.querySelector('.cosmos-bg');
  if (!bg) return;

  const dynamicContainer = document.createElement('div');
  dynamicContainer.id = 'cosmos-dynamic';
  dynamicContainer.style.position = 'absolute';
  dynamicContainer.style.top = '0';
  dynamicContainer.style.left = '0';
  dynamicContainer.style.width = '100vw';
  dynamicContainer.style.height = '100vh';
  dynamicContainer.style.overflow = 'hidden';
  dynamicContainer.style.zIndex = '1'; // Above stars, below UI
  dynamicContainer.style.pointerEvents = 'none'; // Ensure it doesn't block clicks
  bg.appendChild(dynamicContainer);

  // Configuration
  const CONFIG = {
    maxPlanets: 5,
    maxGalaxies: 3,
    planetGradients: [
      ['#302b63', '#0f0c29'], // Dark purple
      ['#1e3c72', '#2a5298'], // Blue
      ['#4b1248', '#2a0845'], // Deep red
      ['#fde047', '#a16207'], // Golden
      ['#d1d5db', '#4b5563'], // Moon/Gray
      ['#0f2027', '#203a43'], // Dark teal
      ['#8e2de2', '#4a00e0'], // Vibrant purple
      ['#00c6ff', '#0072ff'], // Bright blue
      ['#f12711', '#f5af19']  // Fiery
    ]
  };

  let activePlanets = 0;
  let activeGalaxies = 0;

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createPlanet() {
    if (activePlanets >= CONFIG.maxPlanets) return;
    activePlanets++;

    const size = random(150, 800); // from medium to "very bog"
    const planet = document.createElement('div');
    const colors = CONFIG.planetGradients[Math.floor(random(0, CONFIG.planetGradients.length))];
    
    planet.style.position = 'absolute';
    planet.style.width = `${size}px`;
    planet.style.height = `${size}px`;
    planet.style.borderRadius = '50%';
    planet.style.background = `radial-gradient(circle at 30% 30%, ${colors[0]}, ${colors[1]} 80%, #050505 100%)`;
    planet.style.boxShadow = `inset -${size/5}px -${size/5}px ${size/2}px rgba(0,0,0,0.9), 0 0 ${size/10}px rgba(255,255,255,0.05)`;
    planet.style.opacity = '0';
    planet.style.filter = `blur(${random(0, 2)}px)`;

    // Random start and end positions way outside the viewport to ensure smooth transit
    const startX = random(-size, window.innerWidth + size);
    const startY = Math.random() > 0.5 ? -size - 100 : window.innerHeight + size + 100;
    
    const endX = random(-size, window.innerWidth + size);
    const endY = startY < 0 ? window.innerHeight + size + 100 : -size - 100;

    dynamicContainer.appendChild(planet);

    // If it's a golden planet, maybe add rings like Saturn
    if (colors[0] === '#fde047' && Math.random() > 0.3) {
      const ring = document.createElement('div');
      ring.style.position = 'absolute';
      ring.style.top = '50%';
      ring.style.left = '50%';
      ring.style.width = '180%';
      ring.style.height = '40%';
      ring.style.border = `${size / 15}px solid rgba(253, 224, 71, 0.4)`;
      ring.style.borderTopColor = 'rgba(253, 224, 71, 0.8)';
      ring.style.borderBottomColor = 'rgba(253, 224, 71, 0.1)';
      ring.style.borderRadius = '50%';
      ring.style.transform = `translate(-50%, -50%) rotate(${random(10, 40)}deg)`;
      ring.style.boxShadow = `0 0 ${size/10}px rgba(253, 224, 71, 0.3), inset 0 0 ${size/10}px rgba(253, 224, 71, 0.3)`;
      planet.appendChild(ring);
    }

    const duration = random(50000, 150000); // 50s to 150s lifespan

    const anim = planet.animate([
      { opacity: 0, transform: `translate(${startX}px, ${startY}px) rotate(0deg) scale(0.8)` },
      { opacity: random(0.6, 0.9), transform: `translate(${(startX+endX)/2}px, ${(startY+endY)/2}px) rotate(${random(-20, 20)}deg) scale(1.05)`, offset: 0.5 },
      { opacity: 0, transform: `translate(${endX}px, ${endY}px) rotate(${random(-40, 40)}deg) scale(0.8)` }
    ], {
      duration: duration,
      easing: 'ease-in-out',
      fill: 'forwards'
    });

    anim.onfinish = () => {
      planet.remove();
      activePlanets--;
    };
  }

  function createMeteor() {
    const meteor = document.createElement('div');
    meteor.style.position = 'absolute';
    const length = random(80, 250);
    const thickness = random(1, 3);
    meteor.style.width = `${length}px`;
    meteor.style.height = `${thickness}px`;
    
    // Beautiful comet tail gradient
    meteor.style.background = 'linear-gradient(90deg, rgba(255,255,255,1) 0%, rgba(100,200,255,0.8) 20%, rgba(255,255,255,0) 100%)';
    meteor.style.borderRadius = '50px';
    meteor.style.boxShadow = '0 0 10px rgba(100,200,255,0.6)';
    meteor.style.transformOrigin = 'left center';
    
    // Starting position (mostly from top or right)
    let startX, startY;
    if (Math.random() > 0.5) {
      startX = random(0, window.innerWidth);
      startY = -100;
    } else {
      startX = window.innerWidth + 100;
      startY = random(0, window.innerHeight);
    }
    
    // Angle (falling down-left or down-right)
    const angle = random(20, 60) * (startX > window.innerWidth / 2 ? 1 : -1);
    const distance = random(800, 2000);

    const endX = startX + Math.cos(angle * Math.PI / 180) * distance;
    const endY = startY + Math.sin(angle * Math.PI / 180) * distance;

    dynamicContainer.appendChild(meteor);

    const anim = meteor.animate([
      { opacity: 0, transform: `translate(${startX}px, ${startY}px) rotate(${angle}deg)` },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.8 },
      { opacity: 0, transform: `translate(${endX}px, ${endY}px) rotate(${angle}deg)` }
    ], {
      duration: random(1500, 4000), // Fast streak
      easing: 'linear',
      fill: 'forwards'
    });

    anim.onfinish = () => meteor.remove();
  }

  function createGalaxy() {
    if (activeGalaxies >= CONFIG.maxGalaxies) return;
    activeGalaxies++;

    const galaxy = document.createElement('div');
    const size = random(1000, 2000); // Milky way size
    galaxy.style.position = 'absolute';
    galaxy.style.width = `${size}px`;
    galaxy.style.height = `${size}px`;
    galaxy.style.borderRadius = '50%';
    galaxy.style.filter = `blur(${random(80, 150)}px)`;
    galaxy.style.opacity = '0';
    
    const colors = [
      'rgba(168, 85, 247, 0.25)', // Purple
      'rgba(56, 189, 248, 0.2)', // Blue
      'rgba(236, 72, 153, 0.15)', // Pink
      'rgba(16, 185, 129, 0.1)', // Green
      'rgba(250, 204, 21, 0.15)' // Yellow
    ];
    // Shuffle and pick 2-3 colors
    colors.sort(() => 0.5 - Math.random());
    
    galaxy.style.background = `
      radial-gradient(ellipse at ${random(30, 70)}% ${random(30, 70)}%, ${colors[0]}, transparent 60%),
      radial-gradient(circle at ${random(30, 70)}% ${random(30, 70)}%, ${colors[1]}, transparent 50%)
    `;

    const startX = random(-size/3, window.innerWidth - size*0.6);
    const startY = random(-size/3, window.innerHeight - size*0.6);

    dynamicContainer.appendChild(galaxy);

    const anim = galaxy.animate([
      { opacity: 0, transform: `translate(${startX}px, ${startY}px) scale(0.8) rotate(0deg)` },
      { opacity: random(0.5, 0.8), transform: `translate(${startX + random(-150, 150)}px, ${startY + random(-150, 150)}px) scale(1.1) rotate(${random(10, 40)}deg)`, offset: 0.5 },
      { opacity: 0, transform: `translate(${startX + random(-300, 300)}px, ${startY + random(-300, 300)}px) scale(1.3) rotate(${random(20, 80)}deg)` }
    ], {
      duration: random(90000, 180000), // Very slow, majestic
      easing: 'ease-in-out',
      fill: 'forwards'
    });

    anim.onfinish = () => {
      galaxy.remove();
      activeGalaxies--;
    };
  }

  // Random Spawners
  setInterval(() => {
    if (Math.random() > 0.4) createPlanet();
  }, 10000);

  setInterval(() => {
    // Meteor showers happen randomly
    if (Math.random() > 0.7) {
      createMeteor();
      // Chance of a secondary meteor right after
      if (Math.random() > 0.5) setTimeout(createMeteor, random(200, 800));
    }
  }, 3000);

  setInterval(() => {
    createGalaxy();
  }, 45000);

  // Initial population (staggered)
  createGalaxy();
  for(let i=0; i<4; i++) {
    setTimeout(createPlanet, i * 4000);
  }

  // --- ZEN MODE & SUPERHERO EASTER EGG ---
  let isZenMode = false;
  window.toggleUniverseMode = function() {
    document.body.classList.toggle('zen-mode');
    isZenMode = document.body.classList.contains('zen-mode');
  };

  const SUPERHEROES = [
    // Thor
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 0px 10px rgba(56, 189, 248, 0.4));">
      <path d="M0 50 Q 20 40, 40 50 T 80 50" fill="none" stroke="rgba(56, 189, 248, 0.6)" stroke-width="4" stroke-dasharray="5,5" />
      <path d="M60 45 Q 20 30, 15 65 Q 40 55, 55 75 Q 65 60, 60 45 Z" fill="#dc2626"/>
      <path d="M70 35 L 60 20 L 75 30 Z" fill="#e2e8f0"/>
      <path d="M86 35 L 96 20 L 81 30 Z" fill="#e2e8f0"/>
      <circle cx="78" cy="35" r="12" fill="#fcd34d"/>
      <path d="M68 30 Q 78 20, 88 30 L 88 35 Q 78 25, 68 35 Z" fill="#94a3b8"/>
      <rect x="68" y="45" width="20" height="25" fill="#334155" rx="4"/>
      <circle cx="73" cy="52" r="3" fill="#94a3b8"/>
      <circle cx="83" cy="52" r="3" fill="#94a3b8"/>
      <circle cx="73" cy="62" r="3" fill="#94a3b8"/>
      <circle cx="83" cy="62" r="3" fill="#94a3b8"/>
      <rect x="80" y="48" width="30" height="8" fill="#fca5a5" rx="4"/>
      <rect x="105" y="46" width="10" height="12" fill="#8b5cf6" rx="2"/>
      <rect x="110" y="25" width="24" height="35" fill="#cbd5e1" rx="2"/>
      <rect x="108" y="38" width="28" height="9" fill="#94a3b8"/>
      <path d="M130 35 L 160 10 L 150 40 L 180 20 L 165 50 L 190 35" fill="none" stroke="#facc15" stroke-width="3" filter="drop-shadow(0 0 5px #facc15)"/>
    </svg>`,
    
    // Iron Man
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 0px 10px rgba(239, 68, 68, 0.4));">
      <path d="M0 65 L 40 65 M 10 75 L 30 75" stroke="#fcd34d" stroke-width="4" stroke-dasharray="5,5" filter="drop-shadow(0 0 5px #fcd34d)"/>
      <rect x="50" y="45" width="30" height="20" fill="#dc2626" rx="5"/>
      <rect x="55" y="48" width="20" height="14" fill="#b91c1c" rx="3"/>
      <circle cx="65" cy="55" r="5" fill="#38bdf8" filter="drop-shadow(0 0 5px #38bdf8)"/>
      <circle cx="65" cy="55" r="2" fill="#ffffff"/>
      <rect x="58" y="25" width="14" height="18" fill="#dc2626" rx="4"/>
      <path d="M60 28 L 70 28 L 68 40 L 62 40 Z" fill="#facc15"/>
      <circle cx="63" cy="32" r="1.5" fill="#38bdf8"/>
      <circle cx="67" cy="32" r="1.5" fill="#38bdf8"/>
      <rect x="75" y="48" width="25" height="6" fill="#dc2626" rx="2"/>
      <rect x="95" y="46" width="10" height="10" fill="#facc15" rx="2"/>
      <path d="M105 51 L 180 51" stroke="#38bdf8" stroke-width="3" filter="drop-shadow(0 0 8px #38bdf8)"/>
      <circle cx="107" cy="51" r="4" fill="#ffffff"/>
      <rect x="35" y="55" width="18" height="8" fill="#dc2626" rx="2" transform="rotate(20 35 55)"/>
      <rect x="30" y="65" width="10" height="10" fill="#facc15" rx="2"/>
    </svg>`,

    // Captain America
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 0px 8px rgba(59, 130, 246, 0.4));">
      <path d="M0 50 L 50 50" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="8,4" />
      <rect x="50" y="45" width="25" height="20" fill="#1d4ed8" rx="4"/>
      <rect x="50" y="55" width="25" height="5" fill="#ffffff"/>
      <rect x="55" y="55" width="5" height="5" fill="#dc2626"/>
      <rect x="65" y="55" width="5" height="5" fill="#dc2626"/>
      <polygon points="62.5,47 64,52 68,52 65,55 66,60 62.5,57 59,60 60,55 57,52 61,52" fill="#ffffff" transform="scale(0.5) translate(62, 43)"/>
      <circle cx="62.5" cy="35" r="10" fill="#1d4ed8"/>
      <rect x="55" y="35" width="15" height="8" fill="#fca5a5"/>
      <path d="M57 30 L 59 25 L 61 30 M 64 30 L 66 25 L 68 30" stroke="#ffffff" stroke-width="1.5" fill="none"/>
      <rect x="70" y="48" width="25" height="7" fill="#1d4ed8" rx="3"/>
      <rect x="90" y="46" width="8" height="11" fill="#dc2626" rx="2"/>
      <circle cx="105" cy="51" r="18" fill="#dc2626"/>
      <circle cx="105" cy="51" r="14" fill="#ffffff"/>
      <circle cx="105" cy="51" r="10" fill="#dc2626"/>
      <circle cx="105" cy="51" r="6" fill="#1d4ed8"/>
      <polygon points="105,47 106.5,49.5 109,49.5 107,51 108,53.5 105,52 102,53.5 103,51 101,49.5 103.5,49.5" fill="#ffffff"/>
      <rect x="30" y="50" width="22" height="7" fill="#1d4ed8" rx="3"/>
      <rect x="20" y="48" width="12" height="10" fill="#dc2626" rx="2"/>
    </svg>`,

    // Vision
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="opacity: 0.8; filter: drop-shadow(0px 0px 10px rgba(250, 204, 21, 0.5));">
      <defs>
        <linearGradient id="phase" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="transparent"/>
          <stop offset="100%" stop-color="#22c55e"/>
        </linearGradient>
      </defs>
      <rect x="10" y="45" width="40" height="20" fill="url(#phase)" opacity="0.5"/>
      <path d="M60 40 Q 20 20, 10 60 Q 40 45, 50 80 Q 65 60, 60 40 Z" fill="#facc15"/>
      <rect x="50" y="45" width="22" height="25" fill="#22c55e" rx="4"/>
      <circle cx="61" cy="35" r="11" fill="#ef4444"/>
      <rect x="55" y="25" width="12" height="5" fill="#22c55e"/>
      <circle cx="61" cy="30" r="2.5" fill="#facc15" filter="drop-shadow(0 0 4px #facc15)"/>
      <rect x="65" y="48" width="25" height="6" fill="#22c55e" rx="3"/>
      <rect x="85" y="46" width="10" height="10" fill="#facc15" rx="2"/>
      <path d="M63 30 L 190 30" stroke="#facc15" stroke-width="2" filter="drop-shadow(0 0 5px #facc15)" opacity="0.8"/>
      <rect x="30" y="55" width="22" height="6" fill="#22c55e" rx="3" transform="rotate(15 30 55)"/>
      <rect x="25" y="53" width="10" height="10" fill="#facc15" rx="2"/>
    </svg>`,

    // Dr. Doom
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 0px 10px rgba(16, 185, 129, 0.4));">
      <path d="M0 60 Q 30 40, 50 60 T 90 60" fill="none" stroke="rgba(16, 185, 129, 0.6)" stroke-width="6" stroke-dasharray="10,5" />
      <path d="M70 30 L 40 85 L 90 85 Z" fill="#15803d"/>
      <path d="M40 85 Q 65 95, 90 85 Z" fill="#166534"/>
      <rect x="55" y="45" width="20" height="25" fill="#64748b" rx="2"/>
      <circle cx="65" cy="35" r="14" fill="#15803d"/>
      <rect x="58" y="28" width="14" height="16" fill="#94a3b8" rx="4"/>
      <rect x="60" y="32" width="4" height="3" fill="#020617"/>
      <rect x="66" y="32" width="4" height="3" fill="#020617"/>
      <rect x="60" y="38" width="10" height="2" fill="#020617"/>
      <rect x="70" y="48" width="25" height="8" fill="#64748b" rx="3"/>
      <rect x="90" y="46" width="10" height="12" fill="#94a3b8" rx="2"/>
      <circle cx="110" cy="52" r="10" fill="#22c55e" filter="drop-shadow(0 0 10px #22c55e) blur(2px)"/>
      <path d="M120 52 L 180 40 M 120 52 L 180 64 L 170 52 Z" fill="none" stroke="#4ade80" stroke-width="4" filter="drop-shadow(0 0 8px #4ade80)"/>
    </svg>`,

    // Odin
    `<svg width="250" height="120" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 0px 12px rgba(250, 204, 21, 0.4));">
      <path d="M0 70 Q 40 50, 60 70 T 120 70" fill="none" stroke="rgba(250, 204, 21, 0.5)" stroke-width="8" stroke-dasharray="15,5" />
      <path d="M0 65 Q 40 45, 60 65 T 120 65" fill="none" stroke="rgba(56, 189, 248, 0.5)" stroke-width="4" />
      <path d="M70 45 L 30 90 L 80 90 Z" fill="#b45309"/>
      <rect x="60" y="45" width="24" height="30" fill="#facc15" rx="4"/>
      <circle cx="66" cy="52" r="4" fill="#fbbf24"/>
      <circle cx="78" cy="52" r="4" fill="#fbbf24"/>
      <circle cx="72" cy="35" r="12" fill="#fca5a5"/>
      <path d="M60 38 Q 72 65, 84 38 Z" fill="#f8fafc"/>
      <path d="M68 30 L 78 35 M 74 32 L 78 30" stroke="#0f172a" stroke-width="2"/>
      <circle cx="75" cy="32" r="3" fill="#0f172a"/>
      <path d="M62 28 Q 72 15, 82 28 Z" fill="#facc15"/>
      <path d="M65 25 Q 50 10, 65 15 Z" fill="#fef08a"/>
      <path d="M79 25 Q 94 10, 79 15 Z" fill="#fef08a"/>
      <rect x="75" y="48" width="20" height="8" fill="#facc15" rx="3"/>
      <path d="M40 60 L 130 35" stroke="#fcd34d" stroke-width="4" stroke-linecap="round"/>
      <polygon points="130,35 145,25 150,32 135,42" fill="#facc15" filter="drop-shadow(0 0 5px #facc15)"/>
    </svg>`
  ];

  function createSuperhero() {
    if (!isZenMode) return;
    
    const heroWrapper = document.createElement('div');
    heroWrapper.innerHTML = SUPERHEROES[Math.floor(random(0, SUPERHEROES.length))];
    heroWrapper.style.position = 'absolute';
    heroWrapper.style.zIndex = '10'; 
    heroWrapper.style.pointerEvents = 'none'; // Don't block clicks
    
    const isLeftToRight = Math.random() > 0.5;
    const startX = isLeftToRight ? -300 : window.innerWidth + 300;
    const endX = isLeftToRight ? window.innerWidth + 300 : -300;
    const startY = random(100, window.innerHeight - 200);
    const endY = startY + random(-300, 300); 
    
    const scaleX = isLeftToRight ? 1 : -1;

    dynamicContainer.appendChild(heroWrapper);

    const anim = heroWrapper.animate([
      { transform: `translate(${startX}px, ${startY}px) scaleX(${scaleX}) rotate(${isLeftToRight ? 15 : -15}deg)` },
      { transform: `translate(${endX}px, ${endY}px) scaleX(${scaleX}) rotate(${isLeftToRight ? -5 : 5}deg)` }
    ], {
      duration: random(3000, 6000), // Fast flying
      easing: 'ease-in-out',
      fill: 'forwards'
    });

    anim.onfinish = () => heroWrapper.remove();
  }

  // Auto spawn every 2 seconds in Zen Mode
  setInterval(() => {
    if (isZenMode) createSuperhero();
  }, 2000);

  // Spawn on click anywhere in Zen Mode
  document.addEventListener('click', (e) => {
    // Don't spawn if they clicked the logo to turn it off
    if (isZenMode && !e.target.closest('.brand-logo')) {
      createSuperhero();
    }
  });
});
