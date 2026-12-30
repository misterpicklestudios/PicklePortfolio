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
    ['room', 'life', ['work'], 1, 350, 1, ['Second room', 'Tweede kamer'], ['Breaks through the wall: a whole extra room for your collection', 'Breekt de muur door: een hele extra kamer voor je verzameling']],

    ['botw', 'bots', ['ship'], 1, 110, 1, ['Bot workshop', ''], ['Unlocks bots: little robots that do chores when you ask. Starts with the Courier bot', '']],
    ['bfile', 'bots', ['botw'], 1, 220, 1, ['Filing bot', ''], ['A bot that puts the cards you give it in their binders', '']],
    ['bsale', 'bots', ['botw', 'store'], 1, 380, 1, ['Sales and post bots', ''], ['One lists your doubles, the other brings what you sold to the mailbox', '']],
    ['arip', 'bots', ['bfile'], 1, 600, 1, ['Rip bot', ''], ['A robot at its own table that rips the packs you give it', '']],
    ['bspd', 'bots', ['botw'], 6, 90, 1.9, ['Better motors', ''], ['Bots work 20% faster', '']],
    ['bbag', 'bots', ['bfile'], 5, 120, 2, ['Bigger backpacks', ''], ['Bots carry more: 20 more cards, and one more parcel', '']],
    ['bauto', 'bots', ['bsale'], 1, 1200, 1, ['A mind of their own', ''], ['Bots start by themselves when there is work, you no longer have to ask', '']],

    ['hall', 'fact', ['room', 'botw'], 1, 1100, 1, ['Factory hall', ''], ['A big hall behind the second room. Build your own line with belts, buying robots, rippers, bulk bins and crates', '']],
    ['fsplit', 'fact', ['hall'], 1, 220, 1, ['Junctions', ''], ['Splitters, overflow gates, crossings, tunnels and buffers', '']],
    ['fhatch', 'fact', ['fsplit'], 1, 380, 1, ['Supply hatch', ''], ['A block that brings packs, sealed boxes or doubles from your room to the belt', '']],
    ['fexp', 'fact', ['fsplit', 'fspeed'], 1, 1400, 1, ['Express belts', ''], ['Belts that run twice as fast', '']],
    ['fbulk', 'fact', ['hall'], 8, 260, 1.8, ['Better bulk deals', ''], ['Bulk bins and mystery packs earn 3% more of what the cards are worth', '']],
    ['fpow', 'fact', ['hall'], 14, 300, 1.9, ['Thicker cables', ''], ['8 more power for the factory, and pickle batteries that you can place', '']],
    ['fopen', 'fact', ['hall', 'etb'], 1, 900, 1, ['Unboxing line', ''], ['A press that takes boxes apart, and a dock that fetches your parcels', '']],
    ['fsort', 'fact', ['fsplit'], 1, 900, 1, ['Smart sorting', ''], ['Sorters: by what you miss, by value, by hit, by kind', '']],
    ['ffile', 'fact', ['fsort', 'bfile'], 1, 1600, 1, ['Binder robot', ''], ['Files the cards you miss, straight from the belt', '']],
    ['fslv', 'fact', ['fsort', 'slv'], 1, 1200, 1, ['Sleeving station', ''], ['Sleeves and toploaders on the line, so cards sell for more', '']],
    ['fsell', 'fact', ['fsort', 'bsale'], 1, 2200, 1, ['Mail order', ''], ['A listing robot for real buyers, and a tube to the mailbox', '']],
    ['fgrade', 'fact', ['fslv', 'grade'], 1, 5000, 1, ['Grading line', ''], ['Sends in what is worth grading, by itself', '']],
    ['ftri', 'fact', ['fsort'], 1, 2400, 1, ['Three-way sorting', ''], ['A sorter with two rules and three ways out', '']],
    ['fmix', 'fact', ['fsort', 'fbulk'], 1, 3200, 1, ['Mystery packs', ''], ['A machine that wraps ten cards in a mystery pack: half as much again as bulk', '']],
    ['fvend', 'fact', ['fhatch'], 1, 1800, 1, ['Vending machines', ''], ['Sell packs and boxes unopened, for a bit more than they cost', '']],
    ['fcam', 'fact', ['fspeed', 'light'], 1, 2600, 1, ['Factory stream', ''], ['Studio cameras: fans pay more for packs ripped in front of them', '']],
    ['frip3', 'fact', ['fspeed', 'fopen'], 1, 5200, 1, ['Triple rippers', ''], ['A ripper that does three packs in one go', '']],
    ['feff', 'fact', ['fpow'], 6, 900, 1.9, ['Saving power', ''], ['Everything uses 6% less power', '']],
    ['freac', 'fact', ['feff'], 1, 6500, 1, ['Brine reactor', ''], ['A generator that gives 40 power per level', '']],
    ['fspeed', 'fact', ['hall'], 12, 500, 1.85, ['Fine tuning', ''], ['Belts and machines run 12% faster', '']],
    ['fstack', 'fact', ['fopen', 'fspeed'], 7, 2000, 2.6, ['Stacks', ''], ['Machines work with whole stacks of packs at once: 2, 3, 4, 6, 8, 12 and then 16', '']],
    ['fmk', 'fact', ['fsort', 'fspeed'], 5, 4000, 2.8, ['Heavy machines', ''], ['Machines can go one level higher, up to 10', '']],
    ['hall2', 'fact', ['fsplit'], 2, 4500, 7, ['Extension', ''], ['Moves the back wall of the hall: 112 more places to build', '']],
    ['fshow', 'fact', ['fopen'], 1, 1500, 1, ['Scoreboard', ''], ['A big screen with the numbers of your factory. Brings 10% more fans', '']],
    ['fboost', 'fact', ['ffile', 'fpow'], 1, 7000, 1, ['Overclocking', ''], ['A block that makes the machines around it 40% faster', '']],

    ['trade', 'trade', ['store'], 1, 120, 1, ['Trade desk', ''], ['Shops send you orders. Fill them with your doubles and packs: every order makes your name bigger, and a bigger name gets bigger orders', '']],
    ['thag', 'trade', ['trade'], 12, 160, 1.85, ['Negotiating', ''], ['Orders pay 6% more', '']],
    ['tslot', 'trade', ['trade'], 5, 250, 2.6, ['Bigger order book', ''], ['One more order at the same time', '']],
    ['tfast', 'trade', ['thag'], 8, 400, 2, ['Express courier', ''], ['Orders that are done in time pay 6% extra', '']],
    ['fbay', 'trade', ['trade', 'hall'], 1, 700, 1, ['Shipping bay', ''], ['A block for the factory: it packs what your orders need, straight from the belt', '']],
    ['fplan', 'trade', ['fbay', 'fsplit'], 1, 3500, 1, ['Order planner', ''], ['Buying robots can follow your orders and buy the right packs by themselves', '']],
    ['fclerk', 'trade', ['fplan', 'tslot'], 1, 12000, 1, ['Order clerk', ''], ['Accepts new orders by itself, so the factory never stops', '']],

    ['tins', 'supply', [], 1, 45, 1, ['Shop account', 'Klant bij de winkel'], ['Blisters, tins and bundles', 'Blisters, tins en bundles']],
    ['etb', 'supply', ['tins'], 1, 130, 1, ['Loyalty card', 'Klantenkaart'], ['Elite Trainer Boxes, collections and UPCs', 'Elite Trainer Boxes, collecties en UPC’s']],
    ['box', 'supply', ['etb'], 1, 380, 1, ['Pre-orders', 'Voorbestellen'], ['Booster boxes', 'Boosterdozen']],
    ['case', 'supply', ['box'], 1, 4000, 1, ['Loading dock', 'Laadkade'], ['Displays and sealed cases', 'Displays en verzegelde cases']],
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
    ['sdeal', 'sell', ['single'], 5, 700, 2, ['Trade nights', 'Ruilavonden'], ['Missing cards cost 5% less', 'Ontbrekende kaarten kosten 5% minder']],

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
  const BRANCH = { trade: ['Orders', '', '#c8382a'], bots: ['Bots', '', '#2f8f9d'], fact: ['Factory', '', '#7a6a55'], life: ['You and your room', 'Jij en je kamer', '#19a08a'], supply: ['Supply', 'Aanvoer', '#f0a020'], era: ['Eras and imports', 'Tijdperken en import', '#3b8fe0'], stream: ['Stream', 'Stream', '#f0523d'], sell: ['Selling', 'Verkopen', '#a066e0'], care: ['Protection and grading', 'Bescherming en grading', '#6bb12f'] };
  const O = { T, BRANCH, by: Object.fromEntries(T.map((u) => [u.id, u])) };
  if (typeof module !== 'undefined') module.exports = O; else root.Tree = O;
})(globalThis);
