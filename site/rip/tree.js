// The upgrade tree. No upgrade is ever taken away again: there is no reset in this game.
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
    ['fest', 'stream', 6, 0, ['chan'], 5, 2e6, 5, ['Convention stage', 'Podium op een beurs'], ['Viewers cover 4% more of a pack, and +25% new fans', 'Kijkers betalen 4% meer van een pakje, en +25% nieuwe fans']],

    ['tins', 'supply', 1, 2, [], 1, 25, 1, ['Shop account', 'Klant bij de winkel'], ['Blisters, tins and bundles', 'Blisters, tins en bundles']],
    ['etb', 'supply', 2, 2, ['tins'], 1, 110, 1, ['Loyalty card', 'Klantenkaart'], ['Elite Trainer Boxes, collections and UPCs', 'Elite Trainer Boxes, collecties en UPC’s']],
    ['box', 'supply', 3, 2, ['etb'], 1, 320, 1, ['Pre-orders', 'Voorbestellen'], ['Booster boxes', 'Boosterdozen']],
    ['case', 'supply', 4, 2, ['box'], 1, 9e3, 1, ['Loading dock', 'Laadkade'], ['Displays and sealed cases', 'Displays en verzegelde cases']],
    ['whole', 'supply', 3, 3, ['etb'], 10, 240, 2.7, ['Distributor deal', 'Prijs van de verdeler'], ['Everything sealed 3% cheaper', 'Alles wat verzegeld is 3% goedkoper']],
    ['stock', 'supply', 5, 2, ['case'], 1, 15e3, 1, ['Standing order', 'Vaste bestelling'], ['Buys a product again when it runs out', 'Koopt een product opnieuw als het op is']],

    ['swsh', 'era', 2, 4, ['tins'], 1, 150, 1, ['Sword & Shield, 2020', 'Sword & Shield, 2020'], ['Sets from 2020 to 2023', 'Sets van 2020 tot 2023']],
    ['sm', 'era', 3, 4, ['swsh'], 1, 2500, 1, ['Sun & Moon, 2017', 'Sun & Moon, 2017'], ['Sets from 2017 to 2019', 'Sets van 2017 tot 2019']],
    ['xy', 'era', 4, 4, ['sm'], 1, 25e3, 1, ['XY, 2014', 'XY, 2014'], ['Sets from 2014 to 2016', 'Sets van 2014 tot 2016']],
    ['bw', 'era', 5, 4, ['xy'], 1, 15e4, 1, ['Black & White, 2011', 'Black & White, 2011'], ['Sets from 2011 to 2013', 'Sets van 2011 tot 2013']],
    ['dp', 'era', 6, 4, ['bw'], 1, 1e6, 1, ['Diamond & Pearl, 2007', 'Diamond & Pearl, 2007'], ['Sets from 2007 to 2011, HeartGold too', 'Sets van 2007 tot 2011, ook HeartGold']],
    ['ex', 'era', 7, 4, ['dp'], 1, 8e6, 1, ['EX, 2003', 'EX, 2003'], ['Sets from 2003 to 2007', 'Sets van 2003 tot 2007']],
    ['wotc', 'era', 8, 4, ['ex'], 1, 4e7, 1, ['Base Set, 1999', 'Base Set, 1999'], ['Where it all began: 1999 to 2003', 'Waar het begon: 1999 tot 2003']],
    ['ja', 'era', 2, 5, ['tins'], 1, 280, 1, ['Import from Japan', 'Import uit Japan'], ['Japanese packs and boxes, with their box guarantees', 'Japanse pakjes en dozen, met wat er zeker in een doos zit']],
    ['ko', 'era', 3, 5, ['ja'], 1, 1200, 1, ['Import from Korea', 'Import uit Korea'], ['Korean packs and boxes', 'Koreaanse pakjes en dozen']],
    ['zh', 'era', 4, 5, ['ko'], 1, 3600, 1, ['Import from China', 'Import uit China'], ['Packs and boxes from Taiwan and from the mainland', 'Pakjes en dozen uit Taiwan en van het vasteland']],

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
    ['bind', 'sell', 4, 9, ['shelf'], 10, 2500, 3, ['Side-loading binders', 'Mappen met zijvakken'], ['The bonus of every set grows by 15%', 'De bonus van elke set wordt 15% groter']],

    ['multi', 'help', 1, 10, [], 4, 60, 7, ['Bigger table', 'Grotere tafel'], ['Rip 5, 10, 36 or 100 packs in one go', 'Open 5, 10, 36 of 100 pakjes in één keer']],
    ['bud', 'help', 2, 10, ['multi'], 20, 260, 2, ['Rip buddy', 'Hulp bij het openen'], ['Opens packs on the side while you do something else', 'Opent pakjes terwijl jij iets anders doet']],
    ['unbox', 'help', 3, 10, ['bud'], 1, 1600, 1, ['Box cutter crew', 'Uitpakploeg'], ['Your buddy also unpacks sealed products', 'Je hulp pakt ook verzegelde producten uit']],
    ['night', 'help', 3, 11, ['bud'], 8, 900, 2.6, ['Night shift', 'Nachtploeg'], ['Goes on for 2 more hours while the game is closed', 'Werkt 2 uur langer door als het spel dicht is']],
  ].map(([id, branch, x, y, need, max, cost, grow, name, does]) => ({ id, branch, x, y, need, max, cost, grow, name, does }));
  const BRANCH = { stream: ['Stream', 'Stream', '#d8412f'], supply: ['Supply', 'Aanvoer', '#c87a12'], era: ['Eras and imports', 'Tijdperken en import', '#2f6fb0'], care: ['Protection and grading', 'Bescherming en grading', '#3f7a20'], sell: ['Shop and collection', 'Winkel en verzameling', '#7a4bb0'], help: ['Help at the table', 'Hulp aan tafel', '#16321c'] };
  const O = { T, BRANCH, by: Object.fromEntries(T.map((u) => [u.id, u])) };
  if (typeof module !== 'undefined') module.exports = O; else root.Tree = O;
})(globalThis);
