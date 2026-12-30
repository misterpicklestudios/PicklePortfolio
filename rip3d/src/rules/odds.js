// Pull rates, as chances per booster pack.
// "m": counted. English sets: TCGplayer's counts of 700 to 8,000+ packs per set (via pullrates.com, ripmaster.com and tcgkollen.se), Card Shop Live (Scarlet & Violet, 1,728 packs),
// Obsidia TCG (Chaos Rising), and Elite Fourum's community count for Sun & Moon and Sword & Shield. Japanese boxes: counts of 600 to 2,000 boxes per set by collectors (via sugoicards.com and kaikancards.com).
// Everything not in "m" is an estimate from sets of the same era: The Pokemon Company publishes no rates outside mainland China.
(function (root) {
  'use strict';
  const SV = { rr: .1983, ur: .0655, ir: .08, sir: .0116, hr: .0065 }, ACE = { rr: .1694, ur: .0674, ir: .0767, sir: .0117, hr: .0058, ace: .0503 }, ME = { rr: .2091, ur: .0823, ir: .1089, sir: .0125, mhr: .0008 };
  const SM = (gx, fa, sec, x = {}) => ({ v: gx / 100, fa: fa / 100, sec: sec / 100, h: .2, ...x }), SW = { v: .125, vmax: .045, fa: .033, alt: .009, altx: .002, sec: .018, h: .19, rad: .05, amz: .05, tg: .125 };
  const all = 'rr ur ir sir hr'.split(' ');
  const EN = {
    22873: [{ rr: .1354, ur: .0648, ir: .0752, sir: .0315, hr: .0185 }, all], 23120: [{ rr: .138, ur: .066, ir: .077, sir: .0313, hr: .018 }, []], 23228: [{ rr: .138, ur: .066, ir: .077, sir: .0313, hr: .018 }, ['sir']],
    23237: [{ rr: .1328, ur: .0644, ir: .085, sir: .0311, hr: .0194 }, all], 23286: [{ rr: .16, ur: .066, ir: .077, sir: .0211, hr: .0122 }, ['sir']], 23353: [{ rr: .165, ur: .068, ir: .07, sir: .0172, hr: .016, sh: .25, shu: .077 }, ['sir']],
    23381: [ACE, ['sir']], 23473: [ACE, ['sir']], 23529: [{ ...ACE, ir: .083, sir: .0149 }, []], 23537: [ACE, []], 23651: [{ rr: .1694, ur: .0674, ace: .0503, ir: .0767, sir: .0115, hr: .0053 }, [...all, 'ace']],
    23821: [{ rr: .1651, ur: .0746, ace: .0468, ball: .331, master: .0492, sir: .0222, hr: .0056 }, ['rr', 'ur', 'ace', 'ball', 'master', 'sir', 'hr']], 24073: [SV, ['sir']], 24269: [{ rr: .1983, ur: .0639, ir: .0829, sir: .0106, hr: .0067 }, all],
    24325: [{ rr: .2111, ur: .0583, ir: .1639, ball: .3056, master: .0514, sir: .0125, bwr: .002 }, ['rr', 'ur', 'ir', 'ball', 'master', 'sir']], 24380: [{ ...ME, sir: .0099 }, ['rr', 'ur', 'ir', 'sir', 'mhr']], 24448: [ME, ['sir']],
    24541: [{ ...ME, ir: .1111, sir: .0144, mar: .03, ball: .6 }, ['ir', 'sir']], 24587: [{ ...ME, sir: .0123 }, ['sir']], 24655: [{ rr: .203, ur: .0829, ir: .1066, sir: .0121, mhr: .001 }, ['rr', 'ur', 'ir', 'sir', 'mhr']], 24688: [ME, ['sir']], 24831: [ME, []],
    24722: [{ rr: .2102, ir: .1972, cc: .1015, sir: .0488, fut: .0083, rgb: .00025 }, ['rr', 'ir', 'cc', 'sir', 'fut']],
    2848: [{ v: .1056, vmax: .056, fa: .0278, alt: .011, altx: .003, sec: .0175, h: .19 }, ['v', 'vmax', 'fa', 'alt', 'altx', 'sec']], 2585: [{ v: .142, vmax: .022, fa: .0374, sec: .0214, h: .19 }, ['v', 'vmax', 'fa', 'sec']],
    17688: [{ ...SW, tg: .3 }, []], 2754: [{ ...SW, sh: .18, shu: .07 }, []], 2867: [{ cc: .15, v: .2, vmax: .04, fa: .02, sec: .01 }, []],
    1863: [SM(11.15, 4.22, 2.28), 1], 1919: [SM(11.11, 3.59, 2.1), 1], 1957: [SM(10.95, 3.93, 2.54), 1], 2054: [SM(11.85, 3.97, 2.41, { shh: .0872 }), 1], 2071: [SM(8.3, 4.44, 2.22), 1], 2178: [SM(8, 4.3, 2.27, { pri: .0872 }), 1], 2209: [SM(7.44, 3.56, 2.05, { pri: .0791 }), 1],
    2278: [SM(10.34, 3.78, 2.1, { pri: .0547 }), 1], 2295: [SM(15.42, 6.94, 3.08, { pri: .108 }), 1], 2328: [SM(10.28, 4.4, 2.35, { pri: .1217 }), 1], 2377: [SM(9.29, 4.82, 1.72, { pri: .0596 }), 1], 2420: [SM(9.88, 4.12, 2.29), 1], 2464: [SM(12.72, 4.36, 2.34), 1],
    2480: [SM(15.06, 4.87, 3.48, { sh: .212, shu: .1019 }), 1], 2534: [SM(11.93, 3.67, 12.5), 1],
  };
  EN[24326] = EN[24325];
  const ERA = { me: ME, sv: SV, swsh: SW, sm: SM(10.5, 4.1, 2.2, { pri: .07 }), xy: { v: .11, fa: .045, sec: .012, brk: .08, h: .2 }, bw: { v: .083, fa: .04, sec: .014, ace: .028, h: .25 }, hgss: { v: .055, shh: .028, sec: .01, h: .26 }, dp: { v: .055, shh: .028, sec: .01, h: .26 }, ex: { v: .075, star: .0139, sec: .014, h: .3 }, ecard: { h: .33, sec: .02 }, wotc: { h: .333, sec: .012 } };
  // Generations and Legendary Treasures: about half of the packs held a Radiant Collection card, an estimate
  EN[1728] = [{ ...ERA.xy, tg: .5 }, []]; EN[1409] = [{ ...ERA.bw, tg: .5 }, []];
  // Gold Stars: about 1 in 72 packs by what openers of the time report (Elite Fourum), twice as many in Power Keepers
  EN[1383] = [{ ...ERA.ex, star: .0278 }, []];
  const en = (s) => { const [r, m] = EN[s.id] || [ERA[s.era], []]; return { r, m: m === 1 ? ['v', 'fa', 'sec', 'pri', 'sh', 'shu', 'shh'] : m }; };
  // What a Japanese box holds: a number is that many per box, below 1 a chance per box
  const JP = {
    mega: { rr: 4, ar: 3, srt: 1, top: { sar: .28, mur: .018, sr: .702 } }, sv: { rr: 4.5, ar: 3, ace: 1, top: { sar: .15, ur: .08, sr: .77 } }, sv2a: { rr: 4, ar: 3, master: 1, top: { sar: .2, ur: .1, sr: .7 } }, sv11: { rr: 4, ar: 4, master: 1, top: { sar: .25, bwr: .04, sr: .71 } },
    m6a: { rr: 5, ar: 4, sar: 1, fut: .25, cc: 2, rgb: .004 }, m2a: { rr: 10, ar: 3, srt: 1, mar: 1, sar: .4, mur: .02 }, sv8a: { rr: 9, ace: 1, sar: 1, ur: .065, sr: .4, master: 1 }, sv4a: { rr: 10, sh: 8, shu: 1, sr: .3, sar: .2, ar: 1, ur: .08 },
    s12a: { rr: 7, rrr: 3, ar: 3, sr: 1, rad: 1, sar: 1.2, ur: .1 }, s8b: { rr: 7, rrr: 3, chr: 10, csr: 1.5, sr: 1, ur: .15 }, s4a: { rr: 7, rrr: 3, sh: 8, shu: 1, sr: .6, amz: 1, ur: .15 }, sm: { rr: 4.5, tr: 1, pri: 1, chr: 1, rad: 1, top: { hr: .2, ur: .13, sr: .67 } }, smhc: { rr: 10, pri: 1, sr: 1.3, sh: 6, shu: 1, hr: .3, ur: .2 },
    s: { rr: 4, rrr: 2, rad: 1, chr: 2.5, amz: 1, csr: .3, top: { hr: .2, ur: .12, sr: .68 } }, old: { rr: 4, h: 7, sr: 1 },
    oxy: { rr: 3, sr: .85, ur: .2, h: 5 }, obw: { rr: 2.5, sr: .9, ur: .3, h: 6 }, ohgss: { h: 7, sr: .8, sec: 1.2 }, odp: { h: 7, v: 1.6, sr: .5 }, oex: { h: 6, v: 1, star: .12 }, oecard: { h: 11, sr: .6 }, owotc: { h: 20, rad: 2, sr: 1 },
  };
  const COUNTED = { 24459: ['ar', 'srt', 'sar', 'mur'], 24653: ['ar', 'srt', 'sar', 'mur'], 24711: ['ar', 'srt', 'sar', 'mur'], 23599: ['ar', 'master', 'sar', 'ur'], 23909: ['sar', 'ur'], 23645: ['sar', 'ar', 'sr', 'ur', 'rad'], 24721: ['sar'] };
  const jp = (s) => ({ b: JP[s.prof] || JP.sv, m: COUNTED[s.id] || [] });
  const O = { en, jp };
  if (typeof module !== 'undefined') module.exports = O; else root.Odds = O;
})(globalThis);
