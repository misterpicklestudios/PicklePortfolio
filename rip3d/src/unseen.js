// The window is minimised or hidden: nobody sees the room, so it is not drawn, and the graphics card is free for other programs.
// Everything else goes on: the clock, friends in the room, employees, opening by itself, saving. Any sign of a player draws again at once
const seen = (x) => { if (globalThis.APP) globalThis.APP.unseen = !x; };
globalThis.desktop?.seen?.(seen); for (const e of ['focus', 'resize', 'pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => seen(true), { capture: true, passive: true });
