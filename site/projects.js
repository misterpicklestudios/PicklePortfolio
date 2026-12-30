// One block per project. Add a block to add a project; the page builds itself.
// shots: files in img/. With clip: true it is a film: clips/FILE.mp4 plus its first picture clips/FILE.webp. type "phones" shows them side by side, "wide" shows one large photo with small ones below.
// id picks the peeking Mister Pickle (brand/peek-ID.svg) and the playable sample (toys.js). points: what is in it. says: his line when you tap him.
// note: small print under the buttons.
// links: the first one becomes the main button. A project without links shows "soon" instead.
globalThis.PROJECTS = [
  {
    id: 'earth',
    says: {"en": "One spoon for me, one spoon for the planet.", "nl": "Een lepel voor mij, een lepel voor de planeet."},
    points: {
      en: ["A living pixel Earth that heals as you feed it", "Six kitchens in orbit that supply each other", "Foremen, a robot waiter and an order clerk do the work", "Orders and boons without an end, and no resets", "Sixteen residents that come home"],
      nl: ["Een levende pixelaarde die geneest terwijl je ze voedt", "Zes keukens in de ruimte die elkaar bevoorraden", "Voormannen, een robotkelner en een bediende doen het werk", "Bestellingen en bonussen zonder einde, en nooit opnieuw beginnen", "Zestien bewoners die thuiskomen"],
    },
    name: 'Earth Is Hungry', band: '#17465a', ink: '#ffffff',
    platform: { nl: 'Gratis in je browser en op itch.io (vroege versie)', en: 'Free in your browser and on itch.io (early version)' },
    text: {
      nl: 'De aarde is verbrand, chagrijnig en heeft honger. Voed ze tot de zeeën terugkomen, de bossen groeien en de walvissen weer thuis zijn. Een lange incremental met echte automatisering.',
      en: 'The Earth is burnt, grumpy and hungry. Feed it until the seas return, the forests grow and the whales come home. A long incremental with real automation.',
    },
    links: [{ nl: 'Speel de vroege versie', en: 'Play the early version', url: 'earth/play/' }, { nl: 'Bekijk de pagina', en: 'Visit the page', url: 'earth/' }, { nl: 'Bekijk op itch.io', en: 'See it on itch.io', url: 'https://misterpickle.itch.io/earth-is-hungry' }],
    type: 'wide',
    shots: [
      { file: 'earth-clip', clip: true, w: 960, h: 540, nl: 'Gefilmd in het spel, de genezing versneld', en: 'Filmed in the game, with the healing sped up' },
      { file: 'earth-feast', w: 1440, h: 810, nl: 'Een feestmaal: alles telt meer', en: 'A feast: everything counts for more' },
      { file: 'earth-hungry', w: 1440, h: 810, nl: 'Het begin: droog, gebarsten en boos', en: 'The start: dry, cracked and cross' },
      { file: 'earth-oceans', w: 1440, h: 810, nl: 'De oceanen komen terug', en: 'The oceans return' },
      { file: 'earth-orders', w: 1440, h: 810, nl: 'Kies een bonus na elke bestelling', en: 'Pick a boon after every order' },
      { file: 'earth-home', w: 1440, h: 810, nl: 'Opnieuw bewoonbaar', en: 'Habitable again' },
    ],
  },
  {
    id: 'clever',
    says: {"en": "I always get the solitaire. I never get the year.", "nl": "De patience lukt altijd. Het jaartal nooit."},
    points: {
      en: ["Everyone gets the same set, new at midnight", "Rankings for today, this week and all time", "Groups for you and your friends", "Infinite mode when four games are not enough", "Works offline, no ads"],
      nl: ["Iedereen krijgt dezelfde set, nieuw om middernacht", "Ranglijsten voor vandaag, deze week en altijd", "Groepen voor jou en je vrienden", "Oneindige modus als vier spelletjes niet genoeg zijn", "Werkt offline, geen reclame"],
    },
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
      { file: 'clever-clip', clip: true, w: 390, h: 844, nl: 'Five: vind het woord', en: 'Five: find the word' },
      { file: 'clever-day', w: 560, h: 1212, nl: 'On This Day: raad het jaar', en: 'On This Day: guess the year' },
      { file: 'clever-deep', w: 560, h: 1212, nl: 'Deep Cut: hoe zeldzamer, hoe hoger', en: 'Deep Cut: the rarer, the higher' },
      { file: 'clever-solitaire', w: 560, h: 1212, nl: 'Solitaire', en: 'Solitaire' },
    ],
  },
  {
    id: 'chase',
    says: {"en": "If anyone asks: the shiny one, please.", "nl": "Als iemand het vraagt: die glimmende, graag."},
    points: {
      en: ["Search by name, number or set", "Links to PriceCharting, Cardmarket and TCGplayer under each photo", "Pick the exact version, such as reverse holo", "Short help for people buying their first card", "Your list on every device, without an account"],
      nl: ["Zoek op naam, nummer of set", "Links naar PriceCharting, Cardmarket en TCGplayer onder elke foto", "Kies de juiste versie, zoals reverse holo", "Korte uitleg voor wie zijn eerste kaart koopt", "Je lijst op al je toestellen, zonder account"],
    },
    note: { nl: 'Een gratis fanproject, niet gemaakt, gesteund of goedgekeurd door Nintendo, Creatures, Game Freak of The Pokémon Company. Pokémon en de kaarten zijn van hun eigenaars. Kaartfoto’s en gegevens komen van TCGdex.', en: 'A free fan project, not made, sponsored or approved by Nintendo, Creatures, Game Freak or The Pokémon Company. Pokémon and the cards belong to their owners. Card photos and data come from TCGdex.' },
    name: 'Chaselist', band: '#24356b', ink: '#ffffff',
    platform: { nl: 'Browser, op pc en telefoon', en: 'Browser, on computer and phone' },
    text: {
      nl: 'Maak een wishlist van Pokémonkaarten en deel ze met één link. Bij elke kaart staan een foto en prijzen van drie sites, zodat ook wie er niets van kent het juiste cadeau koopt.',
      en: 'Make a wishlist of Pokémon cards and share it with one link. Every card has a photo and prices from three sites, so even someone who knows nothing about them buys the right gift.',
    },
    links: [{ nl: 'Maak een wishlist', en: 'Make a wishlist', url: 'https://chaselist.misterpicklesstudios.workers.dev/' }],
    type: 'wide',
    shots: [
      { file: 'chase-clip', clip: true, w: 960, h: 608, nl: 'Zoek een kaart en zet ze op je lijst', en: 'Find a card and put it on your list' },
      { file: 'chaselist-home', w: 974, h: 745, nl: 'De startpagina met echte kaarten', en: 'The front page with real cards' },
      { file: 'chaselist', w: 976, h: 746, nl: 'Een gedeelde wishlist met prijzen per kaart', en: 'A shared wishlist with prices per card' },
    ],
  },
  {
    id: 'binder',
    says: {"en": "Do not ask what I paid for number seven.", "nl": "Vraag niet wat ik voor nummer zeven betaalde."},
    points: {
      en: ["English and Japanese sets, as set, master set and grandmaster set", "Tick a card and it slides into its own pocket", "Vaults with your own names, to keep your collection apart from what you sell", "Phone and PC stay in step while you scan", "See what your cards are worth, and what the rest would cost"],
      nl: ["Engelse en Japanse sets, als set, master set en grandmaster set", "Vink een kaart aan en ze schuift in haar vakje", "Kluizen met je eigen namen, om je verzameling apart te houden van wat je verkoopt", "Telefoon en pc lopen gelijk terwijl je scant", "Wat je kaarten waard zijn, en wat de rest zou kosten"],
    },
    note: { nl: 'Een gratis fanproject, niet gemaakt, gesteund of goedgekeurd door Nintendo, Creatures, Game Freak of The Pokémon Company. Pokémon en de kaarten zijn van hun eigenaars. Kaartfoto’s en gegevens komen van TCGdex, de Pokémon TCG API en Scrydex.', en: 'A free fan project, not made, sponsored or approved by Nintendo, Creatures, Game Freak or The Pokémon Company. Pokémon and the cards belong to their owners. Card photos and data come from TCGdex, the Pokémon TCG API and Scrydex.' },
    name: 'Binderful', band: '#0f4a47', ink: '#ffffff',
    platform: { nl: 'App voor telefoon en pc, installeer vanuit je browser', en: 'App for phone and computer, install it from your browser' },
    text: {
      nl: 'Je Pokémonkaarten in een map waar je echt door bladert. Wat je hebt zit in kleur in zijn vakje, wat je mist blijft leeg. Scan een kaart met je telefoon en ze schuift op je pc in de map.',
      en: 'Your Pokémon cards in a binder you can really leaf through. What you have sits in its pocket in colour, what you miss stays empty. Scan a card with your phone and it slides into the binder on your PC.',
    },
    links: [{ nl: 'Open je map', en: 'Open your binder', url: 'https://binderful.misterpicklesstudios.workers.dev/' }],
    type: 'wide',
    shots: [
      { file: 'binder-clip', clip: true, w: 960, h: 608, nl: 'Vakjes vullen en bladeren, gefilmd in de app', en: 'Filling pockets and turning pages, filmed in the app' },
      { file: 'binder-book', w: 1440, h: 911, nl: 'De master set, met wat je nog mist', en: 'The master set, with what is still missing' },
      { file: 'binder-vault', w: 1424, h: 810, nl: 'De kluis: al je kaarten bij elkaar', en: 'The vault: all your cards together' },
      { file: 'binder-phone', w: 1440, h: 911, nl: 'Scannen, bladeren en versies op je telefoon', en: 'Scanning, leafing and versions on your phone' },
      { file: 'binder-shelf', w: 1440, h: 911, nl: 'Een kast met vijf mappen en de totale waarde', en: 'A shelf with five binders and the total value' },
    ],
  },
  {
    id: 'stand',
    says: {"en": "Everything must go! Except me. I am not for sale.", "nl": "Alles moet weg! Behalve ik. Ik ben niet te koop."},
    points: {
      en: ["Reads your cards live from Binderful, with how many you have", "A language, condition and price for every copy, and a name for every stamp", "Bulk never goes under the price you choose", "An ad of its own for every card, ready for eBay", "A list to work through for Cardmarket", "A shop page of your own that is always up to date", "Sold? Then the card is out of your binder too"],
      nl: ["Leest je kaarten live uit Binderful, met hoeveel je er hebt", "Een taal, conditie en prijs per exemplaar, en een naam voor elke stempel", "Bulk gaat nooit onder de prijs die jij kiest", "Een eigen advertentie voor elke kaart, klaar voor eBay", "Een lijst om af te werken voor Cardmarket", "Een eigen winkelpagina die altijd klopt", "Verkocht? Dan is de kaart ook uit je map"],
    },
    note: { nl: 'Je kaarten en prijzen bekijken is gratis. Verkopen kan met Pickle Premium: € 4,99 per maand of € 39,99 per jaar, plus btw (in België € 6,03 of € 48,38). Een fanproject, niet gemaakt, gesteund of goedgekeurd door Nintendo, Creatures, Game Freak, The Pokémon Company, eBay of Cardmarket. Pokémon en de kaarten zijn van hun eigenaars. Kaartfoto’s en gegevens komen van TCGdex, de Pokémon TCG API en Scrydex.', en: 'Looking at your cards and prices is free. Selling them needs Pickle Premium: €4.99 a month or €39.99 a year, plus VAT (€6.03 or €48.38 in Belgium). A fan project, not made, sponsored or approved by Nintendo, Creatures, Game Freak, The Pokémon Company, eBay or Cardmarket. Pokémon and the cards belong to their owners. Card photos and data come from TCGdex, the Pokémon TCG API and Scrydex.' },
    name: 'Cardstand', band: '#8f1f2d', ink: '#ffffff',
    platform: { nl: 'Browser, op pc en telefoon', en: 'Browser, on computer and phone' },
    text: {
      nl: 'Verkoop de kaarten uit je map. Cardstand haalt je verzameling uit Binderful, zet er prijzen op en maakt de advertenties voor eBay, een lijst voor Cardmarket en een winkelpagina die je met één link deelt.',
      en: 'Sell the cards in your binder. Cardstand takes your collection from Binderful, puts prices on it and makes the ads for eBay, a list for Cardmarket and a shop page you share with one link.',
    },
    links: [{ nl: 'Open je kraam', en: 'Open your stand', url: 'https://cardstand.misterpicklesstudios.workers.dev/' }, { nl: 'Haal je Premium-key', en: 'Get your Premium key', url: 'https://picklestudio.gumroad.com/l/pickle-premium' }],
    type: 'wide',
    shots: [
      { file: 'stand-shop', w: 1024, h: 992, nl: 'De winkelpagina die een koper ziet', en: 'The shop page a buyer sees' },
      { file: 'stand-stock', w: 1024, h: 992, nl: 'Je aanbod: taal, conditie, aantal en prijs per kaart', en: 'Your stock: language, condition, number and price per card' },
      { file: 'stand-ebay', w: 1024, h: 992, nl: 'Advertenties klaar voor eBay', en: 'Ads ready for eBay' },
    ],
  },
  {
    id: 'display',
    says: {"en": "Louder. No, the other one. Louder!", "nl": "Luider. Nee, die andere. Luider!"},
    points: {
      en: ["Volume per app: quieter Discord, louder game", "Spotify with queue, search and lyrics", "Soundboard that also plays in Discord voice", "RGB lights that pulse with the music", "Temperatures, calendar, LED banner and more"],
      nl: ["Volume per app: Discord stiller, je game luider", "Spotify met wachtrij, zoeken en songteksten", "Soundboard dat ook in Discord-voice speelt", "RGB-verlichting die meepulseert met de muziek", "Temperaturen, kalender, LED-banner en meer"],
    },
    name: 'PC Display', band: '#121318', ink: '#ffffff',
    platform: { nl: 'Windows 10 en 11, met een Android-telefoon', en: 'Windows 10 and 11, with an Android phone' },
    text: {
      nl: 'Je oude telefoon wordt het bedieningspaneel van je pc. Regel het volume per app, bedien Spotify en Discord, speel geluiden af en stuur je RGB-verlichting, zonder je spel te verlaten.',
      en: 'Your old phone becomes the control panel of your PC. Set the volume per app, control Spotify and Discord, play sounds and steer your RGB lights, without leaving your game.',
    },
    links: [{ nl: 'Bekijk de website', en: 'Visit the website', url: 'pcdisplay/' }],
    type: 'wide',
    shots: [
      { file: 'pc-clip', clip: true, w: 960, h: 432, nl: 'Volume regelen en de visualizer, met een testliedje', en: 'Setting volumes and the visualizer, with a test tune' },
      { file: 'pc-dashboard', w: 1200, h: 540, nl: 'Eigen dashboard', en: 'Your own dashboard' },
      { file: 'pc-volume', w: 1200, h: 540, nl: 'Volume per app', en: 'Volume per app' },
      { file: 'pc-visualizer', w: 1200, h: 540, nl: 'Muziekvisualizer', en: 'Music visualizer' },
      { file: 'pc-soundboard', w: 1200, h: 540, nl: 'Soundboard', en: 'Soundboard' },
      { file: 'pc-rgb', w: 1200, h: 540, nl: 'RGB-verlichting', en: 'RGB lights' },
      { file: 'pc-kalender', w: 1200, h: 540, nl: 'Kalender met aftellers', en: 'Calendar with countdowns' },
    ],
  },
  {
    id: 'coin',
    says: {"en": "One more upgrade and then I'll stop.", "nl": "Nog één upgrade en dan stop ik."},
    points: {
      en: ["Ten areas, from Glyph Sanctum to Forge Foundry", "Hatch eggs and build a team of pets", "Open card packs and hunt for secret cards", "Challenge the boss", "A second world: the Coinverse"],
      nl: ["Tien gebieden, van Glyph Sanctum tot Forge Foundry", "Broed eieren uit en bouw een team van huisdieren", "Open kaartpakjes en jaag op geheime kaarten", "Daag de baas uit", "Een tweede wereld: de Coinverse"],
    },
    name: 'Coin Incremental', band: '#3b1d78', ink: '#ffffff',
    platform: { nl: 'Roblox', en: 'Roblox' },
    text: {
      nl: 'Begin met één bronzen munt en groei door tien gebieden. Koop upgrades, verzamel huisdieren, daag de baas uit en reis door naar een tweede wereld: de Coinverse.',
      en: 'Start with a single bronze coin and grow through ten areas. Buy upgrades, collect pets, challenge the boss and travel on to a second world: the Coinverse.',
    },
    links: [{ nl: 'Speel op Roblox', en: 'Play on Roblox', url: 'https://www.roblox.com/games/135391928687247/Coin-Incremental' }],
    type: 'wide',
    shots: [
      { file: 'coin-clip', clip: true, w: 960, h: 394, nl: 'Vlucht door vijf plekken in het spel', en: 'A flight through five places in the game' },
      { file: 'coin-spawn', w: 1400, h: 568, nl: 'Het startplein', en: 'The starting square' },
      { file: 'coin-glyph', w: 1452, h: 605, nl: 'Glyph Sanctum', en: 'Glyph Sanctum' },
      { file: 'coin-plinko', w: 1452, h: 605, nl: 'Plinko voor zilveren munten', en: 'Plinko for silver coins' },
      { file: 'coin-mushroom', w: 1452, h: 605, nl: 'De Mushroom King, een baas die je uitdaagt', en: 'The Mushroom King, a boss to challenge' },
      { file: 'coin-forge', w: 1452, h: 605, nl: 'De Forge Coin Factory', en: 'The Forge Coin Factory' },
      { file: 'coin-areas', w: 638, h: 358, nl: 'De gebieden', en: 'The areas' },
    ],
  },
];

// What is for sale, with where to get the key and what to do with it
globalThis.PREMIUM = {
  url: 'https://picklestudio.gumroad.com/l/pickle-premium', app: 'https://cardstand.misterpicklesstudios.workers.dev/#/more',
  en: { title: 'Pickle Premium', lead: 'Sell your Pokémon cards with Cardstand: an ad for every card, a file for eBay, a list for Cardmarket and a shop page of your own.', year: ['Get a key for a year', '€39.99 + VAT', '€48.38 in Belgium'], month: ['Get a key per month', '€4.99 + VAT', '€6.03 in Belgium'], how: 'How it works', steps: ['Choose a year or a month and pay on Gumroad.', 'Your key is on the page after paying, and in the mail with your receipt.', 'Open Cardstand, connect your Binderful binder, go to More and paste the key.'], have: 'I have a key, open Cardstand', small: 'You can stop any time. Looking at your cards and prices is free, without a key.' },
  nl: { title: 'Pickle Premium', lead: 'Verkoop je Pokémonkaarten met Cardstand: een advertentie voor elke kaart, een bestand voor eBay, een lijst voor Cardmarket en een eigen winkelpagina.', year: ['Haal een key voor een jaar', '€ 39,99 + btw', '€ 48,38 in België'], month: ['Haal een key per maand', '€ 4,99 + btw', '€ 6,03 in België'], how: 'Zo werkt het', steps: ['Kies een jaar of een maand en betaal op Gumroad.', 'Je key staat op de pagina na het betalen, en in de mail met je aankoopbewijs.', 'Open Cardstand, koppel je Binderful-map, ga naar Meer en plak de key.'], have: 'Ik heb een key, open Cardstand', small: 'Je kan altijd stoppen. Je kaarten en prijzen bekijken is gratis, zonder key.' },
};

// The tabs. Every project lies on at least one shelf; Rip Room is a game and about cards, so it lies on two.
// peek: which Mister Pickle looks over the edge. items: ids of projects, or of the two games below.
globalThis.SHELVES = [
  { id: 'games', band: '#8f2a1c', peek: 'coin', tab: '#ff8a5c', items: ['rip', 'rip3d', 'earth', 'clever', 'coin', 'game'], en: ['Games', 'Open packs, feed a planet or grow cucumbers.', ['Push the pile. I dare you.', 'I am not addicted. I just need one more pack.', 'Who left a planet in here?']], nl: ['Games', 'Open pakjes, voed een planeet of kweek komkommers.', ['Duw eens tegen de hoop. Durf je?', 'Ik ben niet verslaafd. Nog één pakje maar.', 'Wie heeft hier een planeet laten liggen?']] },
  { id: 'pokemon', band: '#23326f', peek: 'chase', tab: '#8fb4ff', items: ['binder', 'chase', 'stand', 'rip', 'rip3d'], en: ['Pokémon', 'Keep, wish for and sell your cards.', ['Shiny!', 'Please do not bend them. I have no thumbs either.', 'Tap the air. A pack will burst.']], nl: ['Pokémon', 'Bewaar, wens en verkoop je kaarten.', ['Glimmend!', 'Niet plooien. Ik heb zelf ook geen duimen.', 'Tik in de lucht. Er barst een pakje open.']] },
  { id: 'software', band: '#17181f', peek: 'display', tab: '#c3a6ff', items: ['display'], en: ['Software', 'Handy tools for your PC.'], nl: ['Software', 'Handige programma’s voor je pc.'] },
];
// Games with a page of their own instead of a block on this site
globalThis.EXTRAS = {
  rip: { name: 'Rip Room', url: 'rip/', band: '#1d4526', ink: '#ffffff', img: 'rip-binder', pan: true },
  rip3d: { name: 'Rip Room 3D', url: 'rip3d/', band: '#7a1f16', ink: '#ffffff', img: 'rip3d-room' },
  game: { name: 'Out of the Jar', url: '#game', band: '#356a1b', ink: '#ffffff', img: 'jar-garden', film: 'jar-clip' },
};
// One line for on the shelf, and the photo there
globalThis.TILES = {
  rip: { en: 'Open real sealed packs with real odds and fill a binder for every set.', nl: 'Open echte pakjes met echte kansen en vul een map voor elke set.' },
  rip3d: { en: 'Your own card room to walk around in, alone or with friends. For Windows.', nl: 'Je eigen kaartenkamer om in rond te lopen, alleen of met vrienden. Voor Windows.' },
  game: { en: 'Grow cucumbers, fill jars and see how far a pickle can go.', nl: 'Kweek komkommers, vul potten en kijk hoe ver een augurk kan komen.' },
  earth: { film: 'earth-clip', img: 'earth-oceans', en: 'Feed a burnt planet until the whales come home.', nl: 'Voed een verbrande planeet tot de walvissen weer thuis zijn.' },
  clever: { film: 'clever-clip', img: 'clever-today', pos: '50% 38%', en: 'Four small games a day, the same for everyone.', nl: 'Vier kleine spelletjes per dag, voor iedereen dezelfde.' },
  coin: { film: 'coin-clip', img: 'coin-spawn', en: 'From one bronze coin to a second world, on Roblox.', nl: 'Van één bronzen munt naar een tweede wereld, op Roblox.' },
  binder: { film: 'binder-clip', img: 'binder-book', en: 'Your collection in a binder you can leaf through.', nl: 'Je verzameling in een map waar je door bladert.' },
  chase: { film: 'chase-clip', img: 'chaselist-home', en: 'A wishlist of cards that you share with one link.', nl: 'Een wishlist van kaarten die je met één link deelt.' },
  stand: { pan: true, img: 'stand-shop', en: 'Turn your binder into ads and a shop page.', nl: 'Maak van je map advertenties en een winkelpagina.' },
  display: { film: 'pc-clip', img: 'pc-volume', en: 'Your old phone becomes the control panel of your PC.', nl: 'Je oude telefoon wordt het bedieningspaneel van je pc.' },
};
