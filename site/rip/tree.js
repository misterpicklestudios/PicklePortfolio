// The upgrade tree. No upgrade is ever taken away again: there is no reset in this game.
// It grows from the middle: every branch has its own side, and place() finds the spots. Few levels, each one worth waiting for.
// [id, branch, needs, levels, first price, price growth, [English, Dutch], [what it does, in both], { sets: [era, how many finished first] }]
(function (root) {
  'use strict';
  // stat: what the numbers of a level mean, and v(level) the number itself. coop: only in a shop you run with friends
  const p = (x) => (l) => `${l ? '+' : ''}${Math.round(x * l * 100) / 100}%`, m = (x) => (l) => l ? `−${Math.round(x * l * 100) / 100}%` : '0%', X = (f) => (l) => l ? '×' + Math.round(f(l) * 100) / 100 : '–';
  const T = [
    ['cam', 'stream', [], 8, 12, 2.6, ['Overhead camera', 'Camera boven de tafel'], ['Every pack you rip brings more new fans', 'Elk pakje dat je opent brengt meer nieuwe fans'], { stat: ['New fans', 'Nieuwe fans'], v: p(30) }],
    ['light', 'stream', ['cam'], 8, 45, 2.9, ['Ring light', 'Ringlamp'], ['Your cards shine, and viewers tip more', 'Je kaarten blinken, en kijkers geven meer fooi'], { stat: ['Basic tip', 'Gewone fooi'], v: p(10) }],
    ['mic', 'stream', ['cam'], 8, 70, 3, ['Better microphone', 'Betere microfoon'], ['Viewers pay a bigger part of every pack', 'Kijkers betalen een groter deel van elk pakje'], { stat: ['Part of the pack they pay', 'Deel van het pakje dat ze betalen'], v: (l) => `${10 + 3 * l}%` }],
    ['clip', 'stream', ['light'], 6, 420, 3.4, ['Clip editor', 'Clips van je hits'], ['Your hits go around, and bring more fans', 'Je hits gaan rond, en brengen meer fans'], { stat: ['Fans from a hit', 'Fans door een hit'], v: p(50) }],
    ['hype', 'stream', ['mic'], 5, 650, 4, ['Hype train', 'Hypetrein'], ['Pull a card of $25 or more: 25% more tips for a while', 'Trek een kaart van $25 of meer: een tijd lang 25% meer fooi'], { stat: ['How long', 'Hoelang'], v: (l) => `${25 * l} s` }],
    ['spons', 'stream', ['clip'], 8, 2600, 3.9, ['Sponsor deal', 'Sponsor'], ['Your fans earn you money every second', 'Je fans leveren elke seconde geld op'], { stat: ['Sponsor money', 'Sponsorgeld'], v: X((l) => 1.8 ** (l - 1)) }],
    ['merch', 'stream', ['spons'], 5, 28e3, 4.2, ['Merch stand', 'Merch'], ['Shirts and playmats: your fans bring in more every second', 'Shirts en playmats: je fans leveren elke seconde meer op'], { stat: ['Money from fans', 'Geld van fans'], v: p(30) }],
    ['chan', 'stream', ['spons'], 5, 9e4, 6.5, ['Second channel', 'Tweede kanaal'], ['Two streams at once: a bigger tip, and a bigger part of the pack', 'Twee streams tegelijk: meer fooi, en een groter deel van het pakje'], { stat: ['Basic tip', 'Gewone fooi'], v: p(16) }],
    ['streak', 'stream', ['mic'], 5, 380, 3.4, ['Hot streak', 'Op dreef'], ['Open packs without a break of 12 seconds: tips grow with every one, up to 100 in a row', 'Open pakjes zonder 12 seconden pauze: de fooi groeit bij elk pakje, tot 100 op rij'], { stat: ['At 100 in a row', 'Bij 100 op rij'], v: p(8) }],
    ['sub', 'stream', ['streak'], 4, 3200, 5, ['Sub goal', 'Subdoel'], ['Every 25th pack is a party: tips many times over', 'Elk 25ste pakje is feest: een veelvoud aan fooi'], { stat: ['Tips on pack 25', 'Fooi bij pakje 25'], v: (l) => '×' + (1 + 3 * l) }],
    ['whale', 'stream', ['streak'], 5, 1700, 4.4, ['Big tippers', 'Gulle kijkers'], ['Now and then somebody tips ten times as much', 'Af en toe geeft iemand tien keer zoveel fooi'], { stat: ['Chance per pack', 'Kans per pakje'], v: (l) => `${Math.round(8 * l) / 10}%` }],
    ['mail', 'stream', ['clip'], 5, 2100, 4.4, ['Fan mail', 'Post van fans'], ['A fan sends a sealed gift. Every level brings it sooner, and makes it better', 'Een fan stuurt een verzegeld cadeau. Elk niveau vaker, en beter'], { stat: ['A gift every', 'Een cadeau elke'], v: (l) => l ? `${Math.round(420 * .82 ** (l - 1) / 6) / 10} min` : '–' }],
    ['lang2', 'stream', ['mic', 'ja'], 4, 5200, 4.6, ['Subtitles', 'Ondertitels'], ['Packs from Japan, Korea and China bring more tips', 'Pakjes uit Japan, Korea en China geven meer fooi'], { stat: ['Tips on imports', 'Fooi bij import'], v: p(10) }],
    ['retro', 'stream', ['mail', 'xy'], 4, 32e4, 5, ['Retro night', 'Retro-avond'], ['Sets from XY and before bring more tips', 'Sets van XY en ouder geven meer fooi'], { stat: ['Tips on old sets', 'Fooi bij oude sets'], v: p(12) }],
    ['fest', 'stream', ['chan'], 4, 2e7, 8, ['Convention stage', 'Podium op een beurs'], ['A live crowd: a bigger tip, a bigger part of the pack, and more fans', 'Een volle zaal: meer fooi, een groter deel van het pakje, en meer fans'], { stat: ['Basic tip', 'Gewone fooi'], v: p(25) }],
    ['tour', 'stream', ['fest'], 3, 6e9, 14, ['World tour', 'Wereldtournee'], ['Sold out everywhere: all tips, on every pack', 'Overal uitverkocht: alle fooien, bij elk pakje'], { stat: ['All tips', 'Alle fooien'], v: p(40) }],

    ['tins', 'supply', [], 1, 40, 1, ['Shop account', 'Klant bij de winkel'], ['Blisters, tins and bundles', 'Blisters, tins en bundles']],
    ['etb', 'supply', ['tins'], 1, 220, 1, ['Loyalty card', 'Klantenkaart'], ['Elite Trainer Boxes, collections and UPCs', 'Elite Trainer Boxes, collecties en UPC’s']],
    ['box', 'supply', ['etb'], 1, 900, 1, ['Pre-orders', 'Voorbestellen'], ['Booster boxes', 'Boosterdozen']],
    ['bulkd', 'supply', ['box'], 4, 4200, 5, ['Pallet price', 'Prijs per pallet'], ['Buy 10 or more of something at once and pay less', 'Koop 10 of meer van iets tegelijk en betaal minder'], { stat: ['From 10 at once', 'Vanaf 10 tegelijk'], v: m(2) }],
    ['case', 'supply', ['box'], 1, 45e3, 1, ['Loading dock', 'Laadkade'], ['Displays and sealed cases', 'Displays en verzegelde cases']],
    ['whole', 'supply', ['etb'], 6, 700, 4.6, ['Distributor deal', 'Prijs van de verdeler'], ['Everything sealed costs less', 'Alles wat verzegeld is kost minder'], { stat: ['Price of sealed', 'Prijs van verzegeld'], v: m(5) }],
    ['impo', 'supply', ['whole', 'ja'], 4, 7500, 4.6, ['Customs deal', 'Afspraak met de douane'], ['Everything from Japan, Korea and China costs less', 'Alles uit Japan, Korea en China kost minder'], { stat: ['Price of imports', 'Prijs van import'], v: m(5) }],
    ['vint', 'supply', ['whole', 'dp'], 4, 9e6, 6, ['Vintage dealer', 'Vintage handelaar'], ['Sealed product from 2011 and before costs less', 'Verzegeld van 2011 en ouder kost minder'], { stat: ['Price of old sealed', 'Prijs van oud verzegeld'], v: m(5) }],
    ['stock', 'supply', ['case'], 1, 9e4, 1, ['Standing order', 'Vaste bestelling'], ['Buys a product again when it runs out', 'Koopt een product opnieuw als het op is']],
    ['extra', 'supply', ['whole'], 5, 5200, 5, ['Two stuck together', 'Twee aan elkaar'], ['Sometimes a free pack sticks to the one you open', 'Soms kleeft er een gratis pakje aan je pakje'], { stat: ['Chance per pack', 'Kans per pakje'], v: (l) => `${Math.round(16 * l) / 10}%` }],

    ['scout', 'era', [], 5, 140, 4.4, ['Set guide', 'Setgids'], ['The goals that open the next sets get smaller', 'De doelen die de volgende sets openen worden kleiner'], { stat: ['Goals of a set', 'Doelen van een set'], v: m(6) }],
    ['swsh', 'era', ['tins'], 1, 400, 1, ['Sword & Shield, 2020', 'Sword & Shield, 2020'], ['Sets from 2020 to 2023', 'Sets van 2020 tot 2023'], { sets: ['sv', 3] }],
    ['sm', 'era', ['swsh'], 1, 12e3, 1, ['Sun & Moon, 2017', 'Sun & Moon, 2017'], ['Sets from 2017 to 2019', 'Sets van 2017 tot 2019'], { sets: ['swsh', 3] }],
    ['xy', 'era', ['sm'], 1, 16e4, 1, ['XY, 2014', 'XY, 2014'], ['Sets from 2014 to 2016', 'Sets van 2014 tot 2016'], { sets: ['sm', 3] }],
    ['bw', 'era', ['xy'], 1, 14e5, 1, ['Black & White, 2011', 'Black & White, 2011'], ['Sets from 2011 to 2013', 'Sets van 2011 tot 2013'], { sets: ['xy', 3] }],
    ['dp', 'era', ['bw'], 1, 12e6, 1, ['Diamond & Pearl, 2007', 'Diamond & Pearl, 2007'], ['Sets from 2007 to 2011, HeartGold too', 'Sets van 2007 tot 2011, ook HeartGold'], { sets: ['bw', 3] }],
    ['ex', 'era', ['dp'], 1, 12e7, 1, ['EX, 2003', 'EX, 2003'], ['Sets from 2003 to 2007', 'Sets van 2003 tot 2007'], { sets: ['dp', 3] }],
    ['wotc', 'era', ['ex'], 1, 1e9, 1, ['Base Set, 1999', 'Base Set, 1999'], ['Where it all began: 1999 to 2003', 'Waar het begon: 1999 tot 2003'], { sets: ['ex', 3] }],
    ['ja', 'era', ['tins'], 1, 800, 1, ['Import from Japan', 'Import uit Japan'], ['Japanese packs and boxes, with their box guarantees', 'Japanse pakjes en dozen, met wat er zeker in een doos zit'], { sets: ['', 3] }],
    ['ko', 'era', ['ja'], 1, 5500, 1, ['Import from Korea', 'Import uit Korea'], ['Korean packs and boxes', 'Koreaanse pakjes en dozen'], { sets: ['', 6] }],
    ['zh', 'era', ['ko'], 1, 24e3, 1, ['Import from China', 'Import uit China'], ['Packs and boxes from Taiwan and from the mainland', 'Pakjes en dozen uit Taiwan en van het vasteland'], { sets: ['', 10] }],

    ['slv', 'care', [], 1, 25, 1, ['Penny sleeves', 'Hoesjes'], ['Sleeve a card for 2 cents: it keeps 92% of its value, not 80%', 'Een hoesje kost 2 cent: de kaart houdt 92% van haar waarde, geen 80%']],
    ['aslv', 'care', ['slv'], 5, 110, 3.4, ['Quick sleeving', 'Meteen in een hoesje'], ['New cards worth enough go in a sleeve by themselves', 'Nieuwe kaarten die genoeg waard zijn gaan vanzelf in een hoesje'], { stat: ['Every card above', 'Elke kaart boven'], v: (l) => ['–', '$5', '$2', '$1', '$0.50', '$0.10'][l] }],
    ['top', 'care', ['slv'], 1, 160, 1, ['Toploaders', 'Toploaders'], ['15 cents each: full market value, and ready for grading', '15 cent per stuk: de volle marktwaarde, en klaar voor grading']],
    ['atop', 'care', ['top', 'aslv'], 5, 1300, 4, ['Toploader station', 'Toploaderstation'], ['New cards worth enough go in a toploader by themselves', 'Nieuwe kaarten die genoeg waard zijn gaan vanzelf in een toploader'], { stat: ['Every card above', 'Elke kaart boven'], v: (l) => ['–', '$50', '$20', '$10', '$5', '$2'][l] }],
    ['grade', 'care', ['top'], 1, 1500, 1, ['Grading account', 'Account bij een grader'], ['Send cards in: a 10 is worth far more, a 7 less', 'Stuur kaarten op: een 10 is veel meer waard, een 7 minder']],
    ['eye', 'care', ['grade'], 5, 4200, 4.4, ['Loupe and centering tool', 'Loep en centreermal'], ['You only send in the good ones: more of them come back as a 10', 'Je stuurt enkel de goede op: er komen er meer terug als een 10'], { stat: ['More 10s', 'Meer tienen'], v: p(16) }],
    ['pop', 'care', ['eye'], 5, 6e4, 5, ['Population report', 'Populatierapport'], ['Buyers see how rare your 10 is, and pay more for it', 'Kopers zien hoe zeldzaam je 10 is, en betalen er meer voor'], { stat: ['Price of a 10', 'Prijs van een 10'], v: p(6) }],
    ['wall', 'care', ['pop', 'shelf'], 4, 1e6, 6, ['Slab wall', 'Muur vol slabs'], ['Visitors come for your graded cards: they count for more', 'Bezoekers komen voor je gegradeerde kaarten: die tellen zwaarder'], { stat: ['Graded cards count', 'Gegradeerd telt'], v: (l) => '×' + (1 + .5 * l) }],
    ['gslot', 'care', ['grade'], 5, 7500, 4.6, ['Bigger submissions', 'Grotere zendingen'], ['Send more cards to the grader at once', 'Stuur meer kaarten tegelijk naar de grader'], { stat: ['Cards at once', 'Kaarten tegelijk'], v: (l) => String(5 + 8 * l) }],
    ['gfast', 'care', ['gslot'], 5, 14e3, 4.8, ['Express service', 'Snelle service'], ['Your cards come back sooner', 'Je kaarten zijn sneller terug'], { stat: ['Time at the grader', 'Tijd bij de grader'], v: (l) => `${Math.round(120 * .7 ** l)} s` }],
    ['subs', 'care', ['gslot'], 4, 26e3, 5, ['Grading credits', 'Tegoed bij de grader'], ['Every card you send in costs less', 'Elke kaart die je opstuurt kost minder'], { stat: ['Grading costs', 'Kosten van grading'], v: m(8) }],
    ['agrade', 'care', ['gfast'], 4, 2e5, 6, ['Submission routine', 'Vaste inzending'], ['Doubles worth enough go to the grader by themselves, when it pays', 'Dubbele die genoeg waard zijn gaan vanzelf naar de grader, als het loont'], { stat: ['Every card above', 'Elke kaart boven'], v: (l) => ['–', '$200', '$100', '$50', '$25'][l] }],

    ['store', 'sell', [], 8, 60, 3.3, ['Online store', 'Webwinkel'], ['Your cards sell for more of what they are worth', 'Je kaarten brengen meer op van wat ze waard zijn'], { stat: ['Of the market price', 'Van de marktprijs'], v: (l) => `${75 + 2.5 * l}%` }],
    ['asell', 'sell', ['store'], 5, 260, 4.4, ['Bulk box', 'Bulkdoos'], ['Cheap doubles sell themselves', 'Goedkope dubbele verkopen zichzelf'], { stat: ['Doubles under', 'Dubbele onder'], v: (l) => ['–', '$0.25', '$1', '$3', '$10', '$25'][l] }],
    ['single', 'sell', ['asell'], 1, 2400, 1, ['Singles market', 'Losse kaarten kopen'], ['Buy the cards you miss, for 125% of their price', 'Koop de kaarten die je mist, voor 125% van de prijs']],
    ['sdeal', 'sell', ['single'], 5, 13e3, 4.8, ['Trade nights', 'Ruilavonden'], ['The cards you miss cost less', 'De kaarten die je mist kosten minder'], { stat: ['Of the market price', 'Van de marktprijs'], v: (l) => `${125 - 5 * l}%` }],
    ['shelf', 'sell', ['asell'], 8, 1100, 3.8, ['Display cabinet', 'Vitrinekast'], ['Visitors pay to see your collection, every second', 'Bezoekers betalen elke seconde om je verzameling te zien'], { stat: ['Entrance money', 'Inkomgeld'], v: X((l) => 1.5 ** (l - 1)) }],
    ['first', 'sell', ['store'], 5, 170, 3.8, ['First copy party', 'Feest bij elke nieuwe'], ['Every new card for your binder brings a tip', 'Elke nieuwe kaart voor je map geeft fooi'], { stat: ['Of what it is worth', 'Van haar waarde'], v: (l) => `${7 * l}%` }],
    ['club', 'sell', ['shelf'], 5, 22e3, 5, ['Collector club', 'Verzamelclub'], ['More tips for every set whose goals you finished, up to 100 sets', 'Meer fooi per set waarvan je de doelen haalde, tot 100 sets'], { stat: ['Per finished set', 'Per set'], v: p(.16) }],
    ['bind', 'sell', ['shelf'], 5, 9500, 5, ['Side-loading binders', 'Mappen met zijvakken'], ['The bonus of every set grows', 'De bonus van elke set wordt groter'], { stat: ['Set bonus', 'Bonus van een set'], v: p(20) }],
    ['party', 'sell', ['bind'], 5, 15e4, 5.5, ['Hall of masters', 'Zaal van de mastersets'], ['Your finished master sets pay more every second', 'Je complete mastersets leveren elke seconde meer op'], { stat: ['Money from master sets', 'Geld van mastersets'], v: p(30) }],

    ['touch', 'help', [], 5, 30, 3.8, ['Showmanship', 'Showtalent'], ['Swipe a whole pack by hand and viewers tip more', 'Veeg een heel pakje met de hand en kijkers geven meer fooi'], { stat: ['Tips by hand', 'Fooi met de hand'], v: p(36) }],
    ['swipe', 'help', [], 1, 160, 1, ['Autorip', 'Autorip'], ['A button that rips pack after pack for you, card by card, until you stop it', 'Een knop die pakje na pakje voor je opent, kaart per kaart, tot je hem stopt']],
    ['fast', 'help', ['swipe'], 8, 150, 3.5, ['Quick hands', 'Snelle handen'], ['Autorip needs less time for every card', 'Autorip heeft minder tijd nodig per kaart'], { stat: ['Time per card', 'Tijd per kaart'], v: (l) => `${(.55 * .83 ** l).toFixed(2)} s` }],
    ['multi', 'help', ['swipe'], 7, 420, 6.5, ['More mats', 'Meer matten'], ['More packs open side by side', 'Meer pakjes naast elkaar'], { stat: ['Mats', 'Matten'], v: (l) => String([1, 2, 3, 4, 6, 8, 10, 12][l]) }],
    ['table', 'help', ['multi'], 5, 6500, 5, ['Full table', 'Volle tafel'], ['A table full of packs looks great: more tips for every extra mat', 'Een tafel vol pakjes oogt goed: meer fooi per extra mat'], { stat: ['Per extra mat', 'Per extra mat'], v: p(.4) }],
    ['arip', 'help', ['multi'], 1, 2600, 1, ['Warehouse', 'Magazijn'], ['Room for machines that buy the pack you pick and rip it by themselves', 'Plaats voor machines die het pakje dat jij kiest zelf kopen en openen']],
    ['hall', 'help', ['arip'], 6, 16e3, 6, ['Bigger hall', 'Grotere hal'], ['Room for more machines', 'Plaats voor meer machines'], { stat: ['Places', 'Plaatsen'], v: (l) => String(4 + 2 * l) }],
    ['bud', 'help', ['arip'], 8, 4200, 3.8, ['Machine oil', 'Machineolie'], ['Every machine runs faster', 'Elke machine draait sneller'], { stat: ['Machine speed', 'Snelheid machines'], v: p(6.25) }],
    ['gears', 'help', ['bud'], 4, 25e4, 8, ['Steel gears', 'Stalen tandwielen'], ['Your machines can be improved further than before', 'Je machines kunnen verder verbeterd worden dan voorheen'], { stat: ['Highest machine level', 'Hoogste niveau machine'], v: (l) => String(9 + 2 * l) }],
    ['plant', 'help', ['gears'], 3, 4e8, 14, ['Ripping plant', 'Ripfabriek'], ['A whole factory: every machine a good deal faster', 'Een hele fabriek: elke machine een stuk sneller'], { stat: ['Machine speed', 'Snelheid machines'], v: p(25) }],
    ['mcam', 'help', ['bud'], 5, 35e3, 5, ['Machine cam', 'Camera in het magazijn'], ['Viewers love your machines: what they rip brings more tips', 'Kijkers zijn gek op je machines: wat die openen geeft meer fooi'], { stat: ['Tips on machine packs', 'Fooi bij de machines'], v: p(10) }],
    ['unbox', 'help', ['hall'], 1, 3e4, 1, ['Unpacking line', 'Uitpaklijn'], ['Machines also take tins, bundles and boxes, often cheaper per pack', 'Machines nemen ook tins, bundles en dozen, vaak goedkoper per pakje']],
    ['mdeal', 'help', ['unbox'], 4, 12e4, 6, ['Straight from the factory', 'Recht van de fabriek'], ['Your machines buy cheaper than you do', 'Je machines kopen goedkoper dan jij'], { stat: ['Price for machines', 'Prijs voor machines'], v: m(2.5) }],
    ['fore', 'help', ['hall'], 1, 6e4, 1, ['Foreman', 'Voorman'], ['Sends a machine to the next set by itself when the goals are finished, or the set is complete', 'Stuurt een machine vanzelf naar de volgende set als de doelen gehaald zijn, of de set compleet is']],
    ['night', 'help', ['arip'], 5, 3500, 4.4, ['Night shift', 'Nachtploeg'], ['The machines go on while the game is closed', 'De machines draaien door als het spel dicht is'], { stat: ['How long', 'Hoelang'], v: (l) => `${1 + 3 * l} h` }],

    ['hi5', 'team', [], 5, 300, 4.6, ['High five', 'High five'], ['Together is more fun: more tips for every friend who is in the shop', 'Samen is leuker: meer fooi per vriend die in de winkel is'], { stat: ['Tips per friend', 'Fooi per vriend'], v: p(4), coop: 1 }],
    ['order', 'team', ['hi5'], 4, 3e3, 5.5, ['Group order', 'Groepsbestelling'], ['Order together: sealed costs less for every friend who is in the shop', 'Samen bestellen: verzegeld kost minder per vriend die in de winkel is'], { stat: ['Price per friend', 'Prijs per vriend'], v: m(1), coop: 1 }],
    ['crewm', 'team', ['hi5', 'arip'], 5, 9e3, 5, ['Shift work', 'Ploegendienst'], ['More hands on the machines: they run faster for every friend who is in the shop', 'Meer handen aan de machines: ze draaien sneller per vriend die in de winkel is'], { stat: ['Speed per friend', 'Snelheid per vriend'], v: p(4), coop: 1 }],
  ].map(([id, branch, need, max, cost, grow, name, does, o = {}]) => ({ id, branch, need, max, cost, grow, name, does, ...o }));
  // Before the upgrades became bigger there were more levels of them: what you had then is worth the same now
  const OLD = { cam: 15, light: 15, mic: 15, clip: 12, hype: 6, spons: 15, chan: 8, streak: 10, whale: 10, mail: 8, fest: 5, whole: 10, extra: 8, eye: 8, gslot: 8, gfast: 6, store: 10, sdeal: 6, shelf: 15, first: 8, club: 10, bind: 10, touch: 6, fast: 10, bud: 10, night: 8 }, by = Object.fromEntries(T.map((u) => [u.id, u]));
  const renew = (up) => { for (const id in OLD) if (up[id]) up[id] = Math.min(by[id].max, Math.ceil(up[id] * by[id].max / OLD[id])); };
  const BRANCH = { supply: ['Supply', 'Aanvoer', '#f0a020'], help: ['Table and machines', 'Tafel en machines', '#19a08a'], stream: ['Stream', 'Stream', '#f0523d'], sell: ['Shop and collection', 'Winkel en verzameling', '#a066e0'], care: ['Protection and grading', 'Bescherming en grading', '#6bb12f'], era: ['Eras and imports', 'Tijdperken en import', '#3b8fe0'], team: ['Together', 'Samen', '#e2559b'] };
  // Places around the middle, in pixels. Children sit further out than what they need, spread over the side of their branch; a branch with more ends gets a wider side
  const SIDE = {};
  (function place() {
    const kids = {}, roots = {}; for (const u of T) { const p = u.need.find((n) => by[n].branch === u.branch); u.up = p || ''; (p ? kids[p] = kids[p] || [] : roots[u.branch] = roots[u.branch] || []).push(u); }
    const leaves = (u) => (kids[u.id] || []).reduce((a, k) => a + leaves(k), 0) || 1, ends = (l) => l.reduce((x, u) => x + leaves(u), 0);
    const set = (list, a, b, d) => { const n = ends(list); for (const u of list) { const w = (b - a) * leaves(u) / n, m = (a + w / 2) * Math.PI / 180, r = 225 + 150 * d; u.px = Math.cos(m) * r * 1.12; u.py = Math.sin(m) * r; u.d = d; if (kids[u.id]) set(kids[u.id], a, a + w, d + 1); a += w; } };
    const all = Object.keys(BRANCH), sum = all.reduce((a, b) => a + ends(roots[b]) + 1.2, 0); let at = -90 - 180 * (ends(roots.supply) + 1.2) / sum; for (const b of all) { const w = 360 * (ends(roots[b]) + 1.2) / sum; SIDE[b] = at + w / 2; set(roots[b], at + 5, at + w - 5, 0); at += w; }
    for (let i = 0; i < 500; i++) for (const u of T) for (const v of T) { if (u === v) continue; const x = u.px - v.px, y = (u.py - v.py) * .86, d = Math.hypot(x, y) || 1, w = 142; if (d < w) { const s = (w - d) / d * .25; u.px += x * s; u.py += y * s; v.px -= x * s; v.py -= y * s; } }
    for (const u of T) { u.px = Math.round(u.px); u.py = Math.round(u.py); }
  })();
  const O = { T, BRANCH, SIDE, by, renew };
  if (typeof module !== 'undefined') module.exports = O; else root.Tree = O;
})(globalThis);
