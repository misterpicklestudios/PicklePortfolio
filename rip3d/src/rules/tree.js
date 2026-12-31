// The upgrades of the 3D game. Prices are meant for someone who rips by hand, so everything grows slowly.
// [id, group, needs, levels, first price, price growth, [English, Dutch], [what it does, in both], [era, finished sets]]
(function (root) {
  'use strict';
  const T = [
    ['cam', 'stream', [], 8, 30, 1.65, ['Overhead camera', 'Camera boven het bureau'], ['+15% new fans per pack', '+15% nieuwe fans per pakje']],
    ['light', 'stream', ['cam'], 8, 45, 1.7, ['Ring light', 'Ringlamp'], ['Viewers pay 4% more of what a pack costs', 'Kijkers betalen 4% meer van wat een pakje kost']],
    ['mic', 'stream', ['cam'], 8, 60, 1.7, ['Better microphone', 'Betere microfoon'], ['Viewers pay 4% more of what a pack costs', 'Kijkers betalen 4% meer van wat een pakje kost']],
    ['clip', 'stream', ['light'], 6, 140, 1.9, ['Clip editor', 'Clips van je hits'], ['Hits bring 25% more fans', 'Hits brengen 25% meer fans']],
    ['whale', 'stream', ['mic'], 5, 220, 2, ['Big tippers', 'Gulle kijkers'], ['0.4% chance that a pack gets you ten times the tips', '0,4% kans dat een pakje je tien keer zoveel fooi geeft']],

    ['work', 'life', [], 6, 90, 2, ['Promotion at work', 'Promotie op je werk'], ['Your pay every morning grows by $8', 'Je loon elke ochtend stijgt met $8']],
    ['hands', 'life', [], 6, 35, 1.8, ['Quick fingers', 'Vlugge vingers'], ['Cards go into the binder 25% faster', 'Kaarten gaan 25% sneller in de map']],
    ['ship', 'life', [], 4, 60, 2.1, ['Courier contract', 'Contract met de koerier'], ['Parcels arrive 20% sooner', 'Pakjes komen 20% sneller aan']],
    ['room', 'life', ['work'], 1, 240, 1, ['Second room', 'Tweede kamer'], ['Breaks through the wall: a whole extra room for your collection', 'Breekt de muur door: een hele extra kamer voor je verzameling']],

    ['botw', 'bots', ['ship'], 1, 110, 1, ['Bot workshop', ''], ['Unlocks bots: little robots that do chores when you ask. Starts with the Courier bot', '']],
    ['bfile', 'bots', ['botw'], 1, 220, 1, ['Filing bot', ''], ['A bot that puts the cards you give it in their binders', '']],
    ['bsale', 'bots', ['botw', 'store'], 1, 380, 1, ['Sales and post bots', ''], ['One lists your doubles, the other brings what you sold to the mailbox', '']],
    ['arip', 'bots', ['bfile'], 1, 600, 1, ['Rip bot', ''], ['A robot at its own table that rips the packs you give it', '']],
    ['bspd', 'bots', ['botw'], 6, 90, 1.9, ['Better motors', ''], ['Bots work 20% faster', '']],
    ['bbag', 'bots', ['bfile'], 5, 120, 2, ['Bigger backpacks', ''], ['Bots carry more: 20 more cards, and one more parcel', '']],
    ['bauto', 'bots', ['bsale'], 1, 1200, 1, ['A mind of their own', ''], ['Bots start by themselves when there is work, you no longer have to ask', '']],

    ['hall', 'crew', ['room'], 1, 180, 1, ['Workroom', ''], ['A big room behind the second one, with desks for employees. Room for one to start with', '']],
    ['desks', 'crew', ['hall'], 5, 260, 1.9, ['More desks', ''], ['Room for one more employee', '']],
    ['coffee', 'crew', ['hall'], 6, 140, 1.8, ['Better coffee', ''], ['Employees open packs 7% faster', '']],
    ['hr', 'crew', ['desks'], 4, 220, 2, ['A good job ad', ''], ['Better people apply for the job', '']],
    ['cams', 'crew', ['hall', 'light'], 5, 320, 1.9, ['Camera on every desk', ''], ['Fans pay 4% more of the full price for packs that employees open', '']],

    ['nose', 'show', ['cam'], 5, 80, 1.9, ['A nose for deals', ''], ['More good deals at card shows, and they stay a little longer', '']],
    ['hag', 'show', [], 5, 60, 1.9, ['Haggling', ''], ['Haggling works 8% more often', '']],
    ['stand', 'show', ['store'], 1, 150, 1, ['Your own stand', ''], ['Rent a table at card shows and sell your doubles, slabs and sealed products. Somebody has to stand behind it', '']],
    ['cases', 'show', ['stand'], 5, 120, 1.9, ['Display cases', ''], ['Room for 6 more things on your stand', '']],
    ['circuit', 'show', ['stand'], 2, 900, 6, ['The show circuit', ''], ['Bigger shows: first the regional expo, then the grand convention. More tables, dearer cards, more customers', '']],
    ['shopf', 'show', ['cases', 'work'], 1, 2500, 1, ['Your own store', ''], ['A real store in town, open every day. You pay rent, and somebody has to be behind the counter', '']],
    ['shelf', 'show', ['shopf'], 5, 600, 1.9, ['More shelves', ''], ['Room for 20 more things in the store. The rent goes up by $9', '']],
    ['front', 'show', ['shopf'], 6, 500, 1.9, ['Nicer shop front', ''], ['14% more customers in the store', '']],

    ['trade', 'trade', ['store'], 1, 120, 1, ['Trade desk', ''], ['Shops send you orders. Fill them with your doubles and packs: every order makes your name bigger, and a bigger name gets bigger orders', '']],
    ['thag', 'trade', ['trade'], 12, 160, 1.85, ['Negotiating', ''], ['Orders pay 6% more', '']],
    ['tslot', 'trade', ['trade'], 5, 250, 2.6, ['Bigger order book', ''], ['One more order at the same time', '']],
    ['tfast', 'trade', ['thag'], 8, 400, 2, ['Express courier', ''], ['Orders that are done in time pay 6% extra', '']],

    ['tins', 'supply', [], 1, 45, 1, ['Shop account', 'Klant bij de winkel'], ['Blisters, tins and bundles', 'Blisters, tins en bundles']],
    ['etb', 'supply', ['tins'], 1, 130, 1, ['Loyalty card', 'Klantenkaart'], ['Elite Trainer Boxes, collections and UPCs', 'Elite Trainer Boxes, collecties en UPC’s']],
    ['box', 'supply', ['etb'], 1, 380, 1, ['Pre-orders', 'Voorbestellen'], ['Booster boxes', 'Boosterdozen']],
    ['case', 'supply', ['box'], 1, 4000, 1, ['Loading dock', 'Laadkade'], ['Displays and sealed cases', 'Displays en verzegelde cases']],
    ['regular', 'supply', [], 8, 28, 1.75, ['Regular customer', ''], ['You may take more a day: 3 more packs of every kind, and with every second level one more of everything else. The shop also keeps 15% more for you', '']],
    ['quota', 'supply', ['regular'], 8, 90, 1.8, ['Bigger deliveries', ''], ['18 more packs a day may come to your address', '']],
    ['alert', 'supply', ['tins'], 4, 70, 2, ['Drop alerts', ''], ['Drops stay open 45 minutes longer. With every second level you may take one more', '']],
    ['order', 'supply', ['quota'], 1, 400, 1, ['Shopping list', ''], ['Buys what is on your list every morning, as far as stock and money go', '']],
    ['whole', 'supply', ['etb'], 8, 220, 1.9, ['Distributor deal', 'Prijs van de verdeler'], ['Everything sealed 3% cheaper', 'Alles wat verzegeld is 3% goedkoper']],
    ['extra', 'supply', ['whole'], 5, 500, 2, ['Two stuck together', 'Twee aan elkaar'], ['1% chance that a free pack sticks to the one you open', '1% kans dat er een gratis pakje aan je pakje kleeft']],

    ['slv', 'care', [], 1, 20, 1, ['Penny sleeves', 'Hoesjes'], ['Every card you file gets a sleeve for 2 cents: it sells for 92% of its value, not 80%', 'Elke kaart die je opbergt krijgt een hoesje van 2 cent: ze brengt 92% op, geen 80%']],
    ['top', 'care', ['slv'], 1, 70, 1, ['Toploaders', 'Toploaders'], ['Cards of $8 or more get a toploader for 15 cents: full value, and ready for grading', 'Kaarten vanaf $8 krijgen een toploader van 15 cent: volle waarde, en klaar voor grading']],
    ['grade', 'care', ['top'], 1, 300, 1, ['Grading account', 'Account bij een grader'], ['Post cards to the grader: a 10 is worth far more, a 7 less', 'Stuur kaarten naar de grader: een 10 is veel meer waard, een 7 minder']],
    ['eye', 'care', ['grade'], 5, 500, 2, ['Loupe and centering tool', 'Loep en centreermal'], ['Better at spotting a 10: 10% more of them', 'Je herkent een 10 beter: 10% meer tienen']],
    ['gslot', 'care', ['grade'], 4, 600, 2, ['Bigger submissions', 'Grotere zendingen'], ['5 more cards at the grader at once', '5 kaarten meer tegelijk bij de grader']],
    ['gfast', 'care', ['grade'], 4, 450, 2, ['Express service', 'Snelle service'], ['Grading is 25% quicker', 'Graden gaat 25% sneller']],

    ['store', 'sell', [], 6, 55, 1.9, ['Online store', 'Webwinkel'], ['Cards sell for 2% more of their value', 'Kaarten brengen 2% meer van hun waarde op']],
    ['ads', 'sell', ['store'], 5, 75, 1.9, ['Better listings', 'Betere zoekertjes'], ['Buyers show up 30% sooner', 'Kopers komen 30% sneller']],
    ['single', 'sell', ['store'], 1, 600, 1, ['Singles market', 'Losse kaarten kopen'], ['Order the cards you miss, for 125% of their price', 'Bestel de kaarten die je mist, voor 125% van de prijs']],
    ['sdeal', 'sell', ['single'], 5, 700, 2, ['Trade nights', 'Ruilavonden'], ['Missing cards cost 5% less, and you may order 6 more a day', 'Ontbrekende kaarten kosten 5% minder']],

    ['scout', 'era', [], 5, 110, 2.1, ['Set guide', 'Setgids'], ['The goals that open the next sets get 6% smaller', 'De doelen die de volgende sets openen worden 6% kleiner']],
    ['swsh', 'era', ['tins'], 1, 240, 1, ['Sword & Shield, 2020', 'Sword & Shield, 2020'], ['Sets from 2020 to 2023', 'Sets van 2020 tot 2023'], ['sv', 3]],
    ['sm', 'era', ['swsh'], 1, 1200, 1, ['Sun & Moon, 2017', 'Sun & Moon, 2017'], ['Sets from 2017 to 2019', 'Sets van 2017 tot 2019'], ['swsh', 3]],
    ['xy', 'era', ['sm'], 1, 3500, 1, ['XY, 2014', 'XY, 2014'], ['Sets from 2014 to 2016', 'Sets van 2014 tot 2016'], ['sm', 3]],
    ['bw', 'era', ['xy'], 1, 8000, 1, ['Black & White, 2011', 'Black & White, 2011'], ['Sets from 2011 to 2013', 'Sets van 2011 tot 2013'], ['xy', 3]],
    ['dp', 'era', ['bw'], 1, 16e3, 1, ['Diamond & Pearl, 2007', 'Diamond & Pearl, 2007'], ['Sets from 2007 to 2011, HeartGold too', 'Sets van 2007 tot 2011, ook HeartGold'], ['bw', 3]],
    ['ex', 'era', ['dp'], 1, 32e3, 1, ['EX, 2003', 'EX, 2003'], ['Sets from 2003 to 2007', 'Sets van 2003 tot 2007'], ['dp', 3]],
    ['wotc', 'era', ['ex'], 1, 6e4, 1, ['Base Set, 1999', 'Base Set, 1999'], ['Where it all began: 1999 to 2003', 'Waar het begon: 1999 tot 2003'], ['ex', 3]],
    ['ja', 'era', ['tins'], 1, 200, 1, ['Import from Japan', 'Import uit Japan'], ['Japanese packs and boxes, with their box guarantees', 'Japanse pakjes en dozen, met wat er zeker in een doos zit'], ['', 3]],
    ['ko', 'era', ['ja'], 1, 700, 1, ['Import from Korea', 'Import uit Korea'], ['Korean packs and boxes', 'Koreaanse pakjes en dozen'], ['', 6]],
    ['zh', 'era', ['ko'], 1, 1400, 1, ['Import from China', 'Import uit China'], ['Packs and boxes from Taiwan and from the mainland', 'Pakjes en dozen uit Taiwan en van het vasteland'], ['', 10]],
  ].map(([id, branch, need, max, cost, grow, name, does, sets]) => ({ id, branch, need, max, cost, grow, name, does, sets }));
  const BRANCH = { trade: ['Orders', '', '#c8382a'], bots: ['Bots', '', '#2f8f9d'], crew: ['Employees', '', '#7a6a55'], show: ['Shows and store', '', '#d2568c'], life: ['You and your room', 'Jij en je kamer', '#19a08a'], supply: ['Supply', 'Aanvoer', '#f0a020'], era: ['Eras and imports', 'Tijdperken en import', '#3b8fe0'], stream: ['Stream', 'Stream', '#f0523d'], sell: ['Selling', 'Verkopen', '#a066e0'], care: ['Protection and grading', 'Bescherming en grading', '#6bb12f'] };
  const O = { T, BRANCH, by: Object.fromEntries(T.map((u) => [u.id, u])) };
  if (typeof module !== 'undefined') module.exports = O; else root.Tree = O;
})(globalThis);
