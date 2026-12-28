// Puts the current game next to the desktop shell, so there is only one version of the game to edit.
const fs = require('fs'), path = require('path'), from = path.join(__dirname, '../../site/earth'), to = path.join(__dirname, 'game');
fs.rmSync(to, { recursive: true, force: true });
for (const d of ['play', 'fonts']) fs.cpSync(path.join(from, d), path.join(to, d), { recursive: true });
fs.mkdirSync(path.join(to, 'img')); fs.copyFileSync(path.join(from, 'img/icon.png'), path.join(to, 'img/icon.png'));
