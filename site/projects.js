// One block per project. Add a block to add a project; the page builds itself.
// shots: files in img/. type "phones" shows them side by side, "wide" shows one large photo with small ones below.
// links: the first one becomes the main button. A project without links shows "soon" instead.
globalThis.PROJECTS = [
  {
    name: 'Clever Hour', band: '#ffce4f', ink: '#241a10',
    platform: { nl: 'Android, iPhone en browser', en: 'Android, iPhone and browser' },
    text: {
      nl: 'Vier kleine spelletjes per dag, voor iedereen dezelfde: raad het jaar, geef het zeldzaamste antwoord, vind het woord en leg de patience uit. Met ranglijst, groepen en een oneindige modus.',
      en: 'Four small games a day, the same for everyone: guess the year, give the rarest answer, find the word and finish the solitaire. With rankings, groups and an infinite mode.',
    },
    links: [
      { nl: 'Speel in je browser', en: 'Play in your browser', url: 'https://misterpicklestudios.github.io/cleverhour/play/' },
      { nl: 'Installeer op je telefoon', en: 'Install on your phone', url: 'https://misterpicklestudios.github.io/cleverhour/' },
    ],
    type: 'phones',
    shots: [
      { file: 'clever-today', w: 560, h: 1212, nl: 'Startscherm met de vier spelletjes', en: 'Home screen with the four games' },
      { file: 'clever-day', w: 560, h: 1212, nl: 'On This Day: raad het jaar', en: 'On This Day: guess the year' },
      { file: 'clever-deep', w: 560, h: 1212, nl: 'Deep Cut: hoe zeldzamer, hoe hoger', en: 'Deep Cut: the rarer, the higher' },
      { file: 'clever-five', w: 560, h: 1212, nl: 'Five: vind het woord', en: 'Five: find the word' },
      { file: 'clever-solitaire', w: 560, h: 1212, nl: 'Solitaire', en: 'Solitaire' },
    ],
  },
  {
    name: 'Chaselist', band: '#24356b', ink: '#ffffff',
    platform: { nl: 'Browser, op pc en telefoon', en: 'Browser, on computer and phone' },
    text: {
      nl: 'Maak een wishlist van Pokémonkaarten en deel ze met één link. Bij elke kaart staan een foto en prijzen van drie sites, zodat ook wie er niets van kent het juiste cadeau koopt.',
      en: 'Make a wishlist of Pokémon cards and share it with one link. Every card has a photo and prices from three sites, so even someone who knows nothing about them buys the right gift.',
    },
    links: [{ nl: 'Maak een wishlist', en: 'Make a wishlist', url: 'https://misterpicklestudios.github.io/ChaseList/' }],
    type: 'wide',
    shots: [{ file: 'chaselist', w: 1184, h: 880, nl: 'Een gedeelde wishlist met drie prijzen per kaart', en: 'A shared wishlist with three prices per card' }],
  },
  {
    name: 'PC Display', band: '#121318', ink: '#ffffff',
    platform: { nl: 'Windows 10 en 11, met een Android-telefoon', en: 'Windows 10 and 11, with an Android phone' },
    text: {
      nl: 'Je oude telefoon wordt het bedieningspaneel van je pc. Regel het volume per app, bedien Spotify en Discord, speel geluiden af en stuur je RGB-verlichting, zonder je spel te verlaten.',
      en: 'Your old phone becomes the control panel of your PC. Set the volume per app, control Spotify and Discord, play sounds and steer your RGB lights, without leaving your game.',
    },
    links: [],
    type: 'wide',
    shots: [
      { file: 'pc-dashboard', w: 1200, h: 540, nl: 'Eigen dashboard', en: 'Your own dashboard' },
      { file: 'pc-volume', w: 1200, h: 540, nl: 'Volume per app', en: 'Volume per app' },
      { file: 'pc-visualizer', w: 1200, h: 540, nl: 'Muziekvisualizer', en: 'Music visualizer' },
      { file: 'pc-soundboard', w: 1200, h: 540, nl: 'Soundboard', en: 'Soundboard' },
      { file: 'pc-rgb', w: 1200, h: 540, nl: 'RGB-verlichting', en: 'RGB lights' },
      { file: 'pc-kalender', w: 1200, h: 540, nl: 'Kalender met aftellers', en: 'Calendar with countdowns' },
    ],
  },
  {
    name: 'Coin Incremental', band: '#3b1d78', ink: '#ffffff',
    platform: { nl: 'Roblox', en: 'Roblox' },
    text: {
      nl: 'Begin met één bronzen munt en groei door tien gebieden. Koop upgrades, verzamel huisdieren, daag de baas uit en reis door naar een tweede wereld: de Coinverse.',
      en: 'Start with a single bronze coin and grow through ten areas. Buy upgrades, collect pets, challenge the boss and travel on to a second world: the Coinverse.',
    },
    links: [{ nl: 'Speel op Roblox', en: 'Play on Roblox', url: 'https://www.roblox.com/games/135391928687247/Coin-Incremental' }],
    type: 'wide',
    shots: [
      { file: 'coin-spawn', w: 1400, h: 568, nl: 'Het startplein', en: 'The starting square' },
      { file: 'coin-areas', w: 638, h: 358, nl: 'De gebieden', en: 'The areas' },
    ],
  },
];
