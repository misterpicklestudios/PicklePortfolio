// The upgrade tree. No upgrade is ever taken away again: there is no reset in this game.
// It grows from the middle: every branch has its own side, and place() finds the spots.
// [id, branch, column, row, needs, levels, first price, price growth, [English, Dutch], [what it does, in both]]
(function (root) {
  'use strict';
  const T = [
    ['cam', 'stream', 1, 0, [], 15, 12, 1.9, ['Overhead camera', 'Camera boven de tafel'], ['+15% new fans per pack', '+15% nieuwe fans per pakje']],
    ['light', 'stream', 2, 0, ['cam'], 15, 28, 2, ['Ring light', 'Ringlamp'], ['More in tips from every viewer', 'Elke kijker geeft meer fooi']],
    ['mic', 'stream', 2, 1, ['cam'], 15, 40, 2.05, ['Better microphone', 'Betere microfoon'], ['More in tips from every viewer', 'Elke kijker geeft meer fooi']],
    ['clip', 'stream', 3, 0, ['light'], 12, 200, 2.3, ['Clip editor', 'Clips van je hits'], ['Hits bring 25% more fans', 'Hits brengen 25% meer fans']],
    ['hype', 'stream', 3, 1, ['mic'], 6, 300, 3.6, ['Hype train', 'Hypetrein'], ['A card worth $25 or more brings 25% more tips, 20 seconds longer per level', 'Een kaart van $25 of meer geeft 25% meer fooien, 20 seconden langer per niveau']],
    ['spons', 'stream', 4, 0, ['clip'], 15, 1200, 2.3, ['Sponsor deal', 'Sponsor'], ['Your fans earn you money every second', 'Je fans leveren elke seconde geld op']],
    ['chan', 'stream', 5, 0, ['spons'], 8, 15e3, 5, ['Second channel', 'Tweede kanaal'], ['Viewers cover 3% more of what a pack costs', 'Kijkers betalen 3% meer van wat een pakje kost']],
    ['streak', 'stream', 3, 1, ['mic'], 10, 180, 2.2, ['Hot streak', 'Op dreef'], ['Every pack within 12 seconds of the last: 0.04% more tips, up to 100 packs in a row', 'Elk pakje binnen 12 seconden na het vorige: 0,04% meer fooi, tot 100 pakjes op rij']],
    ['whale', 'stream', 4, 1, ['streak'], 10, 700, 2.6, ['Big tippers', 'Gulle kijkers'], ['0.4% chance that a pack gets you ten times the tips', '0,4% kans dat een pakje je tien keer zoveel fooi geeft']],
    ['mail', 'stream', 4, 2, ['clip'], 8, 900, 2.9, ['Fan mail', 'Post van fans'], ['A fan sends a sealed gift now and then. More often, and better, per level', 'Af en toe stuurt een fan een verzegeld cadeau. Per niveau vaker en beter']],
    ['fest', 'stream', 6, 0, ['chan'], 5, 2e6, 5, ['Convention stage', 'Podium op een beurs'], ['Viewers cover 4% more of a pack, and +25% new fans', 'Kijkers betalen 4% meer van een pakje, en +25% nieuwe fans']],

    ['tins', 'supply', 1, 2, [], 1, 25, 1, ['Shop account', 'Klant bij de winkel'], ['Blisters, tins and bundles', 'Blisters, tins en bundles']],
    ['etb', 'supply', 2, 2, ['tins'], 1, 110, 1, ['Loyalty card', 'Klantenkaart'], ['Elite Trainer Boxes, collections and UPCs', 'Elite Trainer Boxes, collecties en UPC’s']],
    ['box', 'supply', 3, 2, ['etb'], 1, 320, 1, ['Pre-orders', 'Voorbestellen'], ['Booster boxes', 'Boosterdozen']],
    ['case', 'supply', 4, 2, ['box'], 1, 9e3, 1, ['Loading dock', 'Laadkade'], ['Displays and sealed cases', 'Displays en verzegelde cases']],
    ['whole', 'supply', 3, 3, ['etb'], 10, 240, 2.7, ['Distributor deal', 'Prijs van de verdeler'], ['Everything sealed 3% cheaper', 'Alles wat verzegeld is 3% goedkoper']],
    ['stock', 'supply', 5, 2, ['case'], 1, 15e3, 1, ['Standing order', 'Vaste bestelling'], ['Buys a product again when it runs out', 'Koopt een product opnieuw als het op is']],

    ['extra', 'supply', 4, 3, ['whole'], 8, 1500, 3, ['Two stuck together', 'Twee aan elkaar'], ['1% chance that a free pack sticks to the one you open', '1% kans dat er een gratis pakje aan je pakje kleeft']],

    ['scout', 'era', 1, 3, [], 5, 90, 3.6, ['Set guide', 'Setgids'], ['The goals that open the next sets get 6% smaller', 'De doelen die de volgende sets openen worden 6% kleiner']],
    ['swsh', 'era', 2, 4, ['tins'], 1, 150, 1, ['Sword & Shield, 2020', 'Sword & Shield, 2020'], ['Sets from 2020 to 2023', 'Sets van 2020 tot 2023'], ['sv', 3]],
    ['sm', 'era', 3, 4, ['swsh'], 1, 2500, 1, ['Sun & Moon, 2017', 'Sun & Moon, 2017'], ['Sets from 2017 to 2019', 'Sets van 2017 tot 2019'], ['swsh', 3]],
    ['xy', 'era', 4, 4, ['sm'], 1, 25e3, 1, ['XY, 2014', 'XY, 2014'], ['Sets from 2014 to 2016', 'Sets van 2014 tot 2016'], ['sm', 3]],
    ['bw', 'era', 5, 4, ['xy'], 1, 15e4, 1, ['Black & White, 2011', 'Black & White, 2011'], ['Sets from 2011 to 2013', 'Sets van 2011 tot 2013'], ['xy', 3]],
    ['dp', 'era', 6, 4, ['bw'], 1, 1e6, 1, ['Diamond & Pearl, 2007', 'Diamond & Pearl, 2007'], ['Sets from 2007 to 2011, HeartGold too', 'Sets van 2007 tot 2011, ook HeartGold'], ['bw', 3]],
    ['ex', 'era', 7, 4, ['dp'], 1, 8e6, 1, ['EX, 2003', 'EX, 2003'], ['Sets from 2003 to 2007', 'Sets van 2003 tot 2007'], ['dp', 3]],
    ['wotc', 'era', 8, 4, ['ex'], 1, 4e7, 1, ['Base Set, 1999', 'Base Set, 1999'], ['Where it all began: 1999 to 2003', 'Waar het begon: 1999 tot 2003'], ['ex', 3]],
    ['ja', 'era', 2, 5, ['tins'], 1, 280, 1, ['Import from Japan', 'Import uit Japan'], ['Japanese packs and boxes, with their box guarantees', 'Japanse pakjes en dozen, met wat er zeker in een doos zit'], ['', 3]],
    ['ko', 'era', 3, 5, ['ja'], 1, 1200, 1, ['Import from Korea', 'Import uit Korea'], ['Korean packs and boxes', 'Koreaanse pakjes en dozen'], ['', 6]],
    ['zh', 'era', 4, 5, ['ko'], 1, 3600, 1, ['Import from China', 'Import uit China'], ['Packs and boxes from Taiwan and from the mainland', 'Pakjes en dozen uit Taiwan en van het vasteland'], ['', 10]],

    ['slv', 'care', 1, 6, [], 1, 18, 1, ['Penny sleeves', 'Hoesjes'], ['Sleeve a card for 2 cents: it keeps 92% of its value, not 80%', 'Een hoesje kost 2 cent: de kaart houdt 92% van haar waarde, geen 80%']],
    ['aslv', 'care', 2, 7, ['slv'], 5, 60, 2.6, ['Quick sleeving', 'Meteen in een hoesje'], ['Sleeves every new card worth more than $5, $2, $1, 50c, 10c', 'Doet elke nieuwe kaart boven $5, $2, $1, 50c of 10c in een hoesje']],
    ['top', 'care', 2, 6, ['slv'], 1, 75, 1, ['Toploaders', 'Toploaders'], ['15 cents each: full market value, and ready for grading', '15 cent per stuk: de volle marktwaarde, en klaar voor grading']],
    ['atop', 'care', 3, 7, ['top', 'aslv'], 5, 500, 3.2, ['Toploader station', 'Toploaderstation'], ['Toploads every new card worth more than $50, $20, $10, $5, $2', 'Doet elke nieuwe kaart boven $50, $20, $10, $5 of $2 in een toploader']],
    ['grade', 'care', 3, 6, ['top'], 1, 500, 1, ['Grading account', 'Account bij een grader'], ['Send cards in: a 10 is worth far more, a 7 less', 'Stuur kaarten op: een 10 is veel meer waard, een 7 minder']],
    ['eye', 'care', 4, 6, ['grade'], 8, 1000, 2.5, ['Loupe and centering tool', 'Loep en centreermal'], ['Better at spotting a 10: 10% more of them', 'Je herkent een 10 beter: 10% meer tienen']],
    ['gslot', 'care', 5, 6, ['eye'], 8, 2000, 2.8, ['Bigger submissions', 'Grotere zendingen'], ['5 more cards at the grader at once', '5 kaarten meer tegelijk bij de grader']],
    ['gfast', 'care', 5, 7, ['eye'], 6, 3500, 3.2, ['Express service', 'Snelle service'], ['Grading is 25% quicker', 'Graden gaat 25% sneller']],
    ['agrade', 'care', 6, 6, ['gslot'], 4, 3e4, 4, ['Submission routine', 'Vaste inzending'], ['Sends in new cards worth more than $200, $100, $50, $25, when grading pays', 'Stuurt nieuwe kaarten boven $200, $100, $50 of $25 op, als graden loont']],

    ['store', 'sell', 1, 8, [], 10, 40, 2.3, ['Online store', 'Webwinkel'], ['Cards sell for 2% more of their value', 'Kaarten brengen 2% meer van hun waarde op']],
    ['asell', 'sell', 2, 8, ['store'], 5, 120, 3.4, ['Bulk box', 'Bulkdoos'], ['Sells doubles under 25c, $1, $3, $10, $25 by itself', 'Verkoopt dubbele onder 25c, $1, $3, $10 of $25 vanzelf']],
    ['single', 'sell', 3, 8, ['asell'], 1, 650, 1, ['Singles market', 'Losse kaarten kopen'], ['Buy the cards you miss, for 125% of their price', 'Koop de kaarten die je mist, voor 125% van de prijs']],
    ['sdeal', 'sell', 4, 8, ['single'], 6, 3e3, 2.8, ['Trade nights', 'Ruilavonden'], ['Missing cards cost 5% less', 'Ontbrekende kaarten kosten 5% minder']],
    ['shelf', 'sell', 3, 9, ['asell'], 15, 400, 2.2, ['Display cabinet', 'Vitrinekast'], ['Visitors pay to see your collection, every second', 'Bezoekers betalen elke seconde om je verzameling te zien']],
    ['first', 'sell', 2, 9, ['store'], 8, 90, 2.4, ['First copy party', 'Feest bij elke nieuwe'], ['Every new card for your binder brings a tip of 4% of its value', 'Elke nieuwe kaart voor je map geeft een fooi van 4% van haar waarde']],
    ['club', 'sell', 5, 9, ['shelf'], 10, 5000, 2.9, ['Collector club', 'Verzamelclub'], ['0.08% more tips for every set whose goals you finished, up to 100 sets', '0,08% meer fooi per set waarvan je de doelen haalde, tot 100 sets']],
    ['bind', 'sell', 4, 9, ['shelf'], 10, 2500, 3, ['Side-loading binders', 'Mappen met zijvakken'], ['The bonus of every set grows by 10%', 'De bonus van elke set wordt 10% groter']],

    ['touch', 'help', 1, 9, [], 6, 22, 2.8, ['Showmanship', 'Showtalent'], ['Swipe a whole pack by hand and viewers tip 30% more', 'Veeg een heel pakje met de hand en kijkers geven 30% meer fooi']],
    ['swipe', 'help', 1, 10, [], 1, 90, 1, ['Autorip', 'Autorip'], ['A button that rips pack after pack for you, card by card, until you stop it', 'Een knop die pakje na pakje voor je opent, kaart per kaart, tot je hem stopt']],
    ['fast', 'help', 2, 10, ['swipe'], 10, 70, 2.3, ['Quick hands', 'Snelle handen'], ['Autorip takes 14% less time per card', 'Autorip heeft 14% minder tijd nodig per kaart']],
    ['multi', 'help', 2, 11, ['swipe'], 7, 150, 6, ['More mats', 'Meer matten'], ['More packs open side by side: 2, 3, 4, 6, 8, 10, then 12', 'Meer pakjes naast elkaar: 2, 3, 4, 6, 8, 10 en dan 12']],
    ['arip', 'help', 3, 11, ['multi'], 1, 750, 1, ['Warehouse', 'Magazijn'], ['Room for machines that buy the pack you pick and rip it by themselves', 'Plaats voor machines die het pakje dat jij kiest zelf kopen en openen']],
    ['hall', 'help', 4, 12, ['arip'], 6, 4000, 4.2, ['Bigger hall', 'Grotere hal'], ['Room for 2 more machines', 'Plaats voor 2 machines meer']],
    ['bud', 'help', 4, 10, ['arip'], 10, 1200, 2.4, ['Machine oil', 'Machineolie'], ['Every machine runs 5% faster', 'Elke machine draait 5% sneller']],
    ['unbox', 'help', 5, 10, ['bud'], 1, 6000, 1, ['Unpacking line', 'Uitpaklijn'], ['Machines also take tins, bundles and boxes, often cheaper per pack', 'Machines nemen ook tins, bundles en dozen, vaak goedkoper per pakje']],
    ['fore', 'help', 5, 12, ['hall'], 1, 9000, 1, ['Foreman', 'Voorman'], ['Sends a machine to the next set by itself when the goals are finished, or the set is complete', 'Stuurt een machine vanzelf naar de volgende set als de doelen gehaald zijn, of de set compleet is']],
    ['night', 'help', 4, 11, ['arip'], 8, 900, 2.6, ['Night shift', 'Nachtploeg'], ['The machines go on for 2 more hours while the game is closed', 'De machines draaien 2 uur langer door als het spel dicht is']],
  ].map(([id, branch, x, y, need, max, cost, grow, name, does, sets]) => ({ id, branch, x, y, need, max, cost, grow, name, does, sets }));
  const BRANCH = { stream: ['Stream', 'Stream', '#f0523d'], supply: ['Supply', 'Aanvoer', '#f0a020'], era: ['Eras and imports', 'Tijdperken en import', '#3b8fe0'], care: ['Protection and grading', 'Bescherming en grading', '#6bb12f'], sell: ['Shop and collection', 'Winkel en verzameling', '#a066e0'], help: ['Help at the table', 'Hulp aan tafel', '#19a08a'] };
  // Places around the middle, in pixels. Children sit further out than what they need, spread over the side of their branch
  const SIDE = { supply: -90, help: -28, stream: 28, sell: 90, care: 152, era: 212 }, by = Object.fromEntries(T.map((u) => [u.id, u]));
  (function place() {
    const kids = {}, roots = {}; for (const u of T) { const p = u.need.find((n) => by[n].branch === u.branch); u.up = p || ''; (p ? kids[p] = kids[p] || [] : roots[u.branch] = roots[u.branch] || []).push(u); }
    const leaves = (u) => (kids[u.id] || []).reduce((a, k) => a + leaves(k), 0) || 1;
    const set = (list, a, b, d) => { const n = list.reduce((x, u) => x + leaves(u), 0); for (const u of list) { const w = (b - a) * leaves(u) / n, m = (a + w / 2) * Math.PI / 180, r = 205 + 142 * d; u.px = Math.cos(m) * r * 1.12; u.py = Math.sin(m) * r; u.d = d; if (kids[u.id]) set(kids[u.id], a, a + w, d + 1); a += w; } };
    for (const b in SIDE) set(roots[b], SIDE[b] - 27, SIDE[b] + 27, 0);
    for (let i = 0; i < 400; i++) for (const u of T) for (const v of T) { if (u === v) continue; const x = u.px - v.px, y = (u.py - v.py) * .86, d = Math.hypot(x, y) || 1, w = 140; if (d < w) { const s = (w - d) / d * .25; u.px += x * s; u.py += y * s; v.px -= x * s; v.py -= y * s; } }
    for (const u of T) { u.px = Math.round(u.px); u.py = Math.round(u.py); }
  })();
  const O = { T, BRANCH, SIDE, by };
  if (typeof module !== 'undefined') module.exports = O; else root.Tree = O;
})(globalThis);
