(function (K) {
  'use strict';
  let ui = 'en';
  const L = (de, en) => (ui === 'de' ? de : en);
  const app = document.getElementById('app');
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
    }
    e.append(...kids.flat(3).filter((x) => x != null && x !== false && x !== undefined)); return e;
  };
  const NAMES = {
    photo: ['Foto', 'Photo'], video: ['Video', 'Video'], music: ['Musik', 'Music'], gallery: ['Meine Bilder', 'My pictures'], coloring: ['Ausmalen', 'Coloring'], settings: ['Einstellungen', 'Settings'], torch: ['Taschenlampe', 'Flashlight'], maze: ['Labyrinth', 'Maze'],
    quality: ['Bildqualität', 'Image quality'], resolution: ['Videoauflösung', 'Video resolution'], printMode: ['Druckmodus', 'Print mode'], density: ['Druckstärke', 'Print density'], timer: ['Selbstauslöser', 'Self-timer'],
    burst: ['Serienbild', 'Burst'], loop: ['Endlosaufnahme', 'Loop recording'], dateStamp: ['Datum im Bild', 'Date stamp'], volume: ['Lautstärke', 'Volume'], brightness: ['Helligkeit', 'Brightness'], clock: ['Uhrzeit', 'Clock'],
    autoOff: ['Automatisch ausschalten', 'Auto power-off'], language: ['Sprache', 'Language'], screenSaver: ['Bildschirmschoner', 'Screen saver'], format: ['Speicher formatieren', 'Format storage'], reset: ['Zurücksetzen', 'Factory reset'], version: ['Version', 'Version'], flash: ['Blitz', 'Flash'], askPrint: ['Vor Druck fragen', 'Ask before printing'],
    shutter: ['Auslöser', 'Shutter'], start: ['Einschalten', 'Power on'], off: ['Ausschalten', 'Power off'], click: ['Tasten', 'Buttons'], menuMusic: ['Musik im Hauptmenü', 'Main menu music'],
  };
  const name = (k) => NAMES[k][ui === 'de' ? 0 : 1];
  const GERMAN = { 0x96: 'Zeitraffer', 0x93: 'Lautstärke', 0x94: 'Helligkeit', 0xa8: 'Druckstärke', 0x92: 'Selbstauslöser', 0x34: 'Bild-Datum', 0x09: 'An', 0x28: 'Uhrzeit', 0x29: 'Auto-Aus', 0xb2: 'Druckmodus', 0x1e: '1 Min.', 0x1f: '2 Min.', 0x20: '3 Min.', 0x21: '5 Min.', 0x22: '10 Min.', 0xb4: 'Grau', 0xc7: 'Nicht beim Laden', 0x3a: 'Löschen', 0x0b: 'Abbrechen', 0x90: 'Fertig',
    0x72: 'Keine SD-Karte', 0xb6: 'Karte einlegen', 0x75: 'Keine Bilder', 0xbe: 'Keine Musik', 0x7d: 'Akku leer', 0x7e: 'Akku ist leer', 0xb1: 'Zu heiß', 0x73: 'Karte ist voll', 0x74: 'Kartenfehler', 0x7b: 'Karte formatieren?', 0xb5: 'Speicher voll',
    0x06: 'Upgrade, bitte warten...', 0x07: 'Upgrade abgeschlossen.', 0x0d: 'Kein Strom, schaltet in 10 Sek. aus', 0x1a: 'Immer an', 0x2d: 'Zurücksetzen', 0x31: 'Endlosaufnahme', 0x3b: 'Alle löschen', 0x76: 'Geschützt', 0x78: 'Karte bereit', 0x7a: 'Alles zurücksetzen?',
    0x86: 'Bewölkt', 0x87: 'Lampe', 0x88: 'Leuchtstoff', 0xab: 'Papier einlegen', 0xac: 'Serienbild', 0xae: '3-mal', 0xaf: '5-mal', 0xb0: '10-mal', 0xc5: 'Druckt, bitte warten' };
  const ENGLISH = { 0x93: 'Volume', 0x94: 'Brightness', 0xa8: 'Print density', 0x92: 'Self-timer', 0x34: 'Date', 0x28: 'Clock', 0x29: 'Auto off', 0xb2: 'Print mode', 0x2b: 'Screen saver', 0xa7: 'Screen saver', 0x2d: 'Reset camera', 0x31: 'Loop video', 0x55: 'Image quality', 0xac: 'Burst', 0xb4: 'Gray',
    0x3a: 'Delete', 0x3b: 'Delete all', 0x90: 'Done', 0x91: 'Operation failed', 0x1e: '1 min', 0x1f: '2 min', 0x20: '3 min', 0x21: '5 min', 0x22: '10 min', 0x06: 'Upgrade, please wait...', 0x07: 'Upgrade complete.', 0x0d: 'No power, turning off in 10 s', 0x72: 'No SD card', 0xb6: 'Insert an SD card', 0x73: 'Card full', 0x74: 'Card error', 0x7b: 'Format the SD card?', 0x78: 'Card is ready',
    0x79: 'Formatting failed', 0x7a: 'Reset all settings?', 0x7d: 'Low power', 0x7e: 'No power', 0xb1: 'Too hot', 0xb5: 'Memory full', 0xab: 'Please insert paper', 0xc5: 'Printing, please wait', 0xc7: 'No printing while charging' };
  const FRENCH = { 0x95: 'Ralenti', 0x96: 'Accéléré', 0x1e: '1 min', 0x1f: '2 min', 0x20: '3 min', 0x21: '5 min', 0x22: '10 min', 0x08: 'Arrêt', 0x09: 'Marche', 0x0e: 'Non', 0x1a: 'Toujours allumé', 0x1d: 'Fine', 0x93: 'Volume', 0x94: 'Luminosité', 0xa8: 'Densité', 0x92: 'Retardateur', 0x34: 'Date', 0x28: 'Horloge', 0x29: 'Arrêt auto', 0xb2: 'Mode impression', 0x2b: 'Écran de veille', 0xa7: 'Écran de veille', 0x2d: 'Réinitialiser', 0x31: 'Vidéo en boucle', 0x55: 'Qualité image', 0xac: 'Rafale', 0xb4: 'Gris',
    0x3a: 'Supprimer', 0x3b: 'Tout supprimer', 0x46: 'Répéter un', 0x72: 'Pas de carte SD', 0xb6: 'Insérez une carte SD', 0x73: 'Carte pleine', 0x74: 'Erreur de carte', 0x75: 'Aucune image', 0xbe: 'Aucun MP3', 0x76: 'Protégé', 0x78: 'Carte prête', 0x79: 'Échec du formatage', 0x7a: 'Tout réinitialiser?', 0x7b: 'Formater la carte SD?', 0x7d: 'Batterie faible', 0x7e: 'Batterie vide', 
    0x86: 'Nuageux', 0x87: 'Lampe', 0xa9: 'Gagné!', 0xad: 'Délai impression', 0xb1: 'Trop chaud', 0xb5: 'Mémoire pleine', 0xab: 'Insérez du papier', 0xc6: 'Ne pas utiliser en charge', 0xc7: "Pas d'impression en charge", 0x06: 'Mise à jour, patientez...', 0x07: 'Mise à jour terminée.', 0x0d: 'Pas de courant, arrêt dans 10 s' };
  const ITALIAN = { 0x95: 'Rallentato', 0x96: 'Time-lapse', 0x1e: '1 min', 0x1f: '2 min', 0x20: '3 min', 0x21: '5 min', 0x22: '10 min', 0x08: 'Spento', 0x09: 'Acceso', 0x0a: 'Conferma', 0x0b: 'Annulla', 0x0e: 'No', 0x1a: 'Sempre acceso', 0x1d: 'Fine', 0x93: 'Volume', 0x94: 'Luminosità', 0xa8: 'Intensità stampa', 0x92: 'Autoscatto', 0x34: 'Data', 0x28: 'Orologio', 0x29: 'Spegnimento auto', 0xb2: 'Modo di stampa', 0x2b: 'Salvaschermo', 0x2d: 'Ripristina', 0x31: 'Video continuo', 0x55: 'Qualità', 0xac: 'Raffica',
    0x3a: 'Elimina', 0x3b: 'Elimina tutto', 0x46: 'Ripeti uno', 0x72: 'Nessuna scheda SD', 0xb6: 'Inserire la scheda SD', 0x73: 'Scheda piena', 0x74: 'Errore scheda', 0x75: 'Nessun file', 0xbe: 'No musica', 0x76: 'Protetto', 0x78: 'Scheda pronta', 0x79: 'Formattazione fallita', 0x7a: 'Ripristinare tutto?', 0x7b: 'Formattare la scheda?', 0x7d: 'Carica bassa', 0x7e: 'Batteria scarica', 
    0x86: 'Nuvoloso', 0x87: 'Lampada', 0x8a: 'Seppia', 0x90: 'Fatto', 0x91: 'Fallito', 0xa9: 'Hai vinto!', 0xb1: 'Troppo caldo', 0xb5: 'Memoria piena', 0xb7: 'Opzioni', 0xab: 'Inserire carta', 0xc5: 'Stampa in corso...', 0xc6: 'Non usare durante la carica', 0xc7: 'Niente stampa in carica', 0x06: 'Aggiornamento, attendere...', 0x07: 'Aggiornamento completato.', 0x0d: 'Senza corrente, si spegne tra 10 s' };
  const SPANISH = { 0x95: 'Cámara lenta', 0x96: 'Cámara rápida', 0x1e: '1 min', 0x1f: '2 min', 0x20: '3 min', 0x21: '5 min', 0x22: '10 min', 0x08: 'No', 0x09: 'Sí', 0x0c: 'Sí', 0x0f: 'Baja', 0x10: 'Media', 0x11: 'Alta', 0x12: 'Espere...', 0x1a: 'Siempre encendido', 0x1d: 'Fina', 0x93: 'Volumen', 0x94: 'Brillo', 0xa8: 'Intensidad impresión', 0x92: 'Autodisparador', 0x34: 'Fecha', 0x28: 'Reloj', 0x29: 'Apagado auto', 0xb2: 'Modo de impresión', 0x2b: 'Salvapantallas', 0xa7: 'Salvapantallas', 0x2d: 'Restablecer', 0x31: 'Vídeo en bucle', 0x55: 'Calidad imagen', 0xac: 'Ráfaga', 0xb4: 'Gris',
    0x3a: 'Borrar', 0x3b: 'Borrar todo', 0x46: 'Repetir una', 0x72: 'Sin tarjeta SD', 0xb6: 'Inserte una tarjeta SD', 0x73: 'Tarjeta llena', 0x74: 'Error de tarjeta', 0x75: 'No hay fotos', 0xbe: 'No hay música', 0x76: 'Protegido', 0x78: 'Tarjeta lista', 0x79: 'Error al formatear', 0x7a: 'Restablecer todo?', 0x7b: 'Formatear la tarjeta?', 0x7c: 'Borrar este archivo?', 
    0x86: 'Nublado', 0x87: 'Lámpara', 0x90: 'Listo', 0x91: 'Error', 0xa9: 'Ha ganado!', 0xaa: 'Fin del juego', 0xad: 'Impresión diferida', 0xb1: 'Muy caliente', 0xab: 'Inserte papel', 0xc5: 'Imprimiendo, espere...', 0xc6: 'No usar durante la carga', 0xc7: 'No imprime durante la carga', 0x06: 'Actualizando, espere...', 0x07: 'Actualización completada.', 0x0d: 'Sin corriente, se apagará en 10 s' };
  /** Improved camera messages by language; Chinese keeps the original ones. */
  const MESSAGES = { 0: ENGLISH, 2: FRENCH, 3: GERMAN, 4: ITALIAN, 5: SPANISH };

  // Words inside our images, by camera language
  const CAPTIONS = [
    { photo: 'Photo', video: 'Video', music: 'Music', gallery: 'My pictures', coloring: 'Coloring', settings: 'Settings', torch: 'Flashlight', maze: 'Maze', boot: 'Hello!', shutdown: 'See you!', lowBattery: 'Please charge me', usb: 'Connected to computer', webcam: 'Webcam', noPages: 'No pictures on the SD card' },
    { photo: '拍照', video: '录像', music: '音乐', gallery: '我的照片', coloring: '涂色', settings: '设置', torch: '手电筒', maze: '迷宫', boot: '你好！', shutdown: '再见！', lowBattery: '请充电', usb: '已连接电脑', webcam: '摄像头', noPages: 'SD 卡上没有图片' },
    { photo: 'Photo', video: 'Vidéo', music: 'Musique', gallery: 'Mes images', coloring: 'Coloriage', settings: 'Réglages', torch: 'Lampe', maze: 'Labyrinthe', boot: 'Bonjour !', shutdown: 'À bientôt !', lowBattery: 'À recharger', usb: 'Connecté à l’ordinateur', webcam: 'Webcam', noPages: 'Aucune image sur la carte SD' },
    { photo: 'Foto', video: 'Video', music: 'Musik', gallery: 'Meine Bilder', coloring: 'Ausmalen', settings: 'Einstellungen', torch: 'Taschenlampe', maze: 'Labyrinth', boot: 'Hallo!', shutdown: 'Bis bald!', lowBattery: 'Bitte aufladen', usb: 'Mit dem Computer verbunden', webcam: 'Webcam', noPages: 'Keine Bilder auf der SD-Karte' },
    { photo: 'Foto', video: 'Video', music: 'Musica', gallery: 'Le mie foto', coloring: 'Colorare', settings: 'Impostazioni', torch: 'Torcia', maze: 'Labirinto', boot: 'Ciao!', shutdown: 'A presto!', lowBattery: 'Da ricaricare', usb: 'Collegata al computer', webcam: 'Webcam', noPages: 'Nessuna immagine sulla scheda SD' },
    { photo: 'Foto', video: 'Vídeo', music: 'Música', gallery: 'Mis fotos', coloring: 'Colorear', settings: 'Ajustes', torch: 'Linterna', maze: 'Laberinto', boot: '¡Hola!', shutdown: '¡Hasta pronto!', lowBattery: 'Hay que cargarla', usb: 'Conectada al ordenador', webcam: 'Webcam', noPages: 'No hay dibujos en la tarjeta SD' },
  ];
  /** own text or the word in the camera language */
  const word = (k) => S.words[k] || withName(k, CAPTIONS[S.defaults.language][k]);
  /** "Hallo!" -> "Hallo Mia!", "Bis bald!" -> "Bis bald, Mia!" */
  const withName = (k, t) => {
    const n = S.childName.trim(); if (!n || !(k === 'boot' || (k === 'shutdown' && S.nameOff))) return t;
    return t.replace(/(\s?[!！])$/, (_, end) => (S.defaults.language === 1 ? '，' : k === 'boot' ? ' ' : ', ') + n + end);
  };
  const setWord = (k) => (v) => { if (!v || v === withName(k, CAPTIONS[S.defaults.language][k])) delete S.words[k]; else S.words[k] = v; };
  /** Start picture: greeting or a card with the contact for whoever finds the camera */
  const LOST = ['Found? Please call:', '捡到请联系：', 'Trouvé ? Appelez :', 'Gefunden? Bitte anrufen:', 'Trovata? Chiamare:', '¿Encontrada? Llame al:'];
  const lostTitle = () => S.lostTitle || LOST[S.defaults.language];
  const drawBoot = (x) => (S.bootText === 'lost' ? K.theme.lostFound(x, lostTitle(), S.lostContact) : K.theme.boot(x, word('boot')));
  const startWait = () => S.startWait ?? (S.themed && S.bootText === 'lost' ? 3 : 0); // until a time is selected, it follows the kind of text
  let orig, P, base, custom = null, S, preview = 'menu', sel = 0, page = 0, textLang = 3;
  const canvas = h('canvas', { width: 320, height: 240, role: 'img' }), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const paint = (w, hh, f) => { const c = h('canvas', { width: w, height: hh }), x = c.getContext('2d', { willReadFrequently: true }); f(x); return x; };
  const original = () => ({
    themed: false, design: 'calm', color: 'classic', menu: P.mainMenu.tasks.filter((t) => !t.added).map((t) => t.key), menuChanged: false, menuColored: false, words: {}, versionText: '', childName: '', nameOff: true, bootText: 'greeting', lostTitle: '', lostContact: '', startWait: null, askPrint: false, quickView: false, startInPhotoMode: false, printHold: false, plainPrintMessages: false, simplePictures: false, appIcons: false, simpleVideo: false, videoExpert: false, photoExpert: false, simpleMusic: false, frames: [], sounds: Object.fromEntries(Object.keys(P.sounds).map((k) => [k, 'original'])), ownSounds: {},
    settings: [...P.settings.keys], defaults: Object.fromEntries(Object.entries(P.defaults).map(([k, d]) => [k, d.added ? 9 : base.getDefault(k)])), texts: {}, fixUmlauts: false, simplePhotoMode: false, font: false, blink: P.blink.original, chargeStep: P.chargeStep.original, coloring: null, images: {},
  });
  // a custom file with own coloring pages no longer contains the original ones
  const originalPages = () => custom?.coloring ? [] : Array.from({ length: P.coloring.count }, (_, i) => P.coloring.first + i);
  // titles of included pictures that were renamed in 1.15
  const RENAMED = { Einhorn: 'Prinzessin mit Einhorn', 'Einhorn 2': 'Einhorn mit Schmetterling', Regenbogen: 'Einhorn auf dem Regenbogen', Octopus: 'Oktopus', Delphin: 'Delfin' };
  const customPages = () => (custom ? custom.pages.map((jpeg, i) => { const n = custom.project.pages?.[i] || `${i + 1}`; return { name: RENAMED[n] || n, jpeg }; }) : []);
  const settingsKeys = () => (S.askPrint ? [...P.settings.keys, 'askPrint'] : P.settings.keys);
  /** Everything needed to continue later; images, coloring pages and own sounds are read from the firmware itself. */
  const project = () => ({ v: 1, ...S, images: Object.keys(S.images).map(Number), ownSounds: undefined, frames: S.frames.map((f) => f.name), coloring: S.coloring && { shuffle: S.coloring.shuffle },
    pages: S.coloring ? [...S.coloring.keep.map((id) => `Original ${id - P.coloring.first + 1}`), ...S.coloring.own.map((p) => p.name)] : [] });
  // camera messages of 1.15 that were replaced in 1.16
  const OUTDATED = { 0: { 0x06: 'Updating, please wait', 0x07: 'Update finished, restarting' }, 3: { 0x06: 'Update läuft, bitte warten', 0x07: 'Update fertig, Kamera startet neu' } };
  const savedTexts = (list = {}, lang) => Object.fromEntries(Object.entries(list).filter(([id, text]) => OUTDATED[lang]?.[id] !== text));
  function restore({ project: q }) {
    const o = original(), s = { ...o }; for (const k of Object.keys(o)) if (q[k] !== undefined && k !== 'images' && k !== 'ownSounds' && k !== 'frames') s[k] = q[k];
    s.appIcons = q.appIcons ?? !!s.themed; // new in 1.25: files made before get the symbols too
    s.defaults = { ...o.defaults, ...q.defaults }; s.sounds = { ...o.sounds, ...q.sounds };
    if (s.themed) for (const [lang, list] of Object.entries(MESSAGES)) s.texts = { ...s.texts, [lang]: { ...list, ...savedTexts(s.texts[lang], lang) } }; // texts that were improved since the file was made
    s.images = Object.fromEntries((q.images || []).filter((id) => id >= 0 && id < P.resources.count).map((id) => [id, base.resourceBytes(id)]));
    s.frames = (q.frames || []).slice(0, P.frames.max).map((name, i) => ({ name, jpeg: base.resourceBytes(frameIds()[i]) }));
    s.coloring = q.coloring && custom.coloring ? { keep: [], own: customPages(), shuffle: !!q.coloring.shuffle } : null;
    for (const [k, id] of Object.entries(P.sounds)) if (s.sounds[k] === 'own') s.ownSounds[k] = soundSamples(id);
    return s;
  }
  const frameIds = () => Array.from({ length: P.frames.max }, (_, i) => base.u32(P.frames.list + (P.frames.filters + i) * 4));
  const soundSamples = (id) => { const b = base.resourceBytes(id), v = new DataView(b.buffer), f = K.wavInfo(b); return Array.from({ length: f.samples }, (_, i) => v.getInt16(44 + i * 2, true) / 32768); };
  const samplesOf = (k) => (S.sounds[k] === 'soft' ? K.sounds[k](base.soundFormat(P.sounds[k]).rate) : S.sounds[k] === 'own' ? S.ownSounds[k] : null);
  const calm = () => Object.assign(original(), {
    themed: true, menu: ['photo', 'gallery', 'coloring', 'settings'], menuChanged: true, menuColored: false, fixUmlauts: true, simplePhotoMode: true, font: true, blink: 800, chargeStep: 2, coloring: custom?.coloring ? { keep: [], own: customPages(), shuffle: true } : { keep: originalPages(), own: [], shuffle: true }, texts: Object.fromEntries(Object.entries(MESSAGES).map(([lang, list]) => [lang, { ...list }])),
    askPrint: true, quickView: true, printHold: true, plainPrintMessages: true, simplePictures: true, appIcons: true, simpleVideo: true, simpleMusic: true, sounds: { shutter: 'soft', start: 'soft', off: 'soft', click: 'soft', music: 'none' },
    settings: ['volume', 'brightness', 'density', 'timer', 'dateStamp', 'clock', 'autoOff', 'printMode', 'askPrint', 'version'],
    defaults: { ...original().defaults, language: ui === 'de' ? 3 : 0, flash: 8, volume: 0x9b, brightness: 0x9d, dateStamp: 9, autoOff: 0x21 },
  });
  const labels = () => Object.fromEntries(P.mainMenu.tasks.map((t) => [t.key, word(t.key)]));

  // canvas symbol -> palette indices
  function symbol(kind, level, only, size = 32, high = size) {
    const px = paint(size, high, (x) => K.theme.icon(x, kind, level)).getImageData(0, 0, size, high).data, list = Object.entries(P.extraColors).filter(([k]) => !only || only.includes(k)).map(([k, i]) => [i, K.theme.colors[k]]).concat(only && !only.includes('white') ? [] : [[252, [255, 255, 255]]]);
    return Uint8Array.from({ length: size * high }, (_, i) => {
      const [r, g, b, a] = px.subarray(i * 4, i * 4 + 4); if (a < 128) return P.icons.transparent;
      return list.reduce((best, [id, c]) => { const e = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; return e < best[1] ? [id, e] : best; }, [0, 1e9])[0];
    });
  }
  function options() {
    K.theme.use(S);
    const o = { images: {}, defaults: {}, texts: S.texts, fixUmlauts: S.fixUmlauts, simplePhotoMode: S.simplePhotoMode };
    const jpeg = (draw) => K.encodeJpegToFit(paint(320, 240, draw).getImageData(0, 0, 320, 240).data, 320, 240, 26000).jpeg, put = (id, draw) => { o.images[id] = jpeg(draw); };
    if (S.menuChanged) {
      o.mainMenu = S.menu;
      K.menuEntries(P, S.menu).forEach(({ res }, i) => put(res, (x) => K.theme.menu(x, S.menu, labels(), i, S.menuColored)));
      put(P.res.menuIdle, (x) => K.theme.menu(x, S.menu, labels(), -1, S.menuColored));
      if (S.menuColored) o.steadyMenu = true;
      if (inMenu('torch')) o.torch = [false, true].map((on) => jpeg((x) => K.theme.torch(x, on)));
    }
    if (S.themed) {
      put(P.res.boot, drawBoot);
      for (const k of ['shutdown', 'charge', 'lowBattery', 'usb', 'webcam']) put(P.res[k], (x) => K.theme[k](x, word(k)));
      put(P.res.settingsBg, (x) => K.theme.settingsLight(x, word('settings'))); o.colors = K.theme.colors; o.lightSettings = true;
      const b = P.chargeBar, bar = paint(b.width, b.height, K.theme.chargeBar);
      o.images[P.res.chargeBar] = K.encodeJpegToFit(bar.getImageData(0, 0, b.width, b.height).data, b.width, b.height, 8000).jpeg;
      o.icons = { [P.icons.flashOff]: symbol('flash', 0), [P.icons.flashOn]: symbol('flash', 1, ['ink', 'sun']) };
      for (const id of P.icons.printer) o.icons[id] = symbol('printer', 0, ['ink', 'inkLight', 'coral', 'sage', 'white']);
      P.icons.battery.forEach((id, i) => { o.icons[id] = symbol('battery', i, ['ink', 'coral', 'sage', 'white']); });
    }
    if (S.simpleMusic || S.appIcons || S.simplePictures || (S.simpleVideo && S.videoExpert)) { o.colors = { ...Object.fromEntries(Object.keys(P.extraColors).map((k) => [k, K.theme.colors[k]])), ...o.colors }; o.icons ??= {}; }
    if (S.simpleVideo) o.simpleVideo = S.videoExpert ? 'expert' : true;
    if (S.simpleVideo && S.videoExpert) for (const [k, id] of Object.entries(P.video.icons)) o.icons[id] = symbol(k, 0, ['ink', 'coral', 'cream', 'white'], 30);
    if (S.simpleMusic) {
      o.simpleMusic = true; put(P.music.image, K.theme.music);
      o.icons[P.music.icons.volume] = symbol('volume', 0, ['ink'], 24); o.icons[P.music.icons.play] = symbol('play', 0, ['pink', 'white'], 64);
      const k = P.songs.icons; o.icons[k.note] = symbol('note', 0, ['white']); o.icons[k.bars] = symbol('bars', 0, ['pink'], 30); o.icons[k.barsLight] = symbol('barsLight', 0, ['white'], 30);
    }
    if (S.simplePhotoMode && !S.photoExpert) o.lockPhotoEffects = true;
    if (S.simplePhotoMode && S.photoExpert && S.frames.length) o.frames = S.frames.map((f) => f.jpeg);
    if (S.font) o.font = K.font;
    if (S.blink !== P.blink.original) o.blink = S.blink;
    if (S.chargeStep !== P.chargeStep.original) o.chargeStep = S.chargeStep;
    if (S.coloring) {
      const pages = [...S.coloring.keep.map((i) => base.resourceBytes(i)), ...S.coloring.own.map((p) => p.jpeg)];
      // no page in the camera: only the SD card counts, a hint is shown if it is empty or missing
      o.coloring = pages.length ? { pages, shuffle: S.coloring.shuffle } : { pages: [K.encodeJpeg(paint(640, 360, (x) => K.theme.cardHint(x, word('noPages'))).getImageData(0, 0, 640, 360).data, 640, 360, 60)], shuffle: S.coloring.shuffle, hint: true };
    }
    for (const [id, j] of Object.entries(S.images)) if (!S.coloring || id < P.coloring.first || id >= P.coloring.first + P.coloring.count) o.images[id] = j;
    if (S.askPrint) o.askPrint = true;
    if (S.quickView) o.quickView = true;
    if (S.startInPhotoMode) o.startInPhotoMode = true;
    if (startWait()) o.startWait = startWait();
    o.settingsPages = o.photoKey = true; // no switch: these buttons have no other use there
    if (S.printHold) o.printHold = true;
    if (S.plainPrintMessages) o.plainPrintMessages = true;
    if (S.simplePictures) { o.simplePictures = true; o.icons[P.pictures.play.icon] = symbol('mark', 0, ['appVideo', 'white'], 60); }
    if (S.appIcons) { o.appSymbols = true; for (const [k, id] of Object.entries(P.apps.icons)) if (k !== 'maze' || (S.menuChanged && S.menu.includes(k))) o.icons[id] = symbol('corner', k, [P.apps.colors[k], 'white'], ...P.icons.sizes[id]); }
    o.sounds = {}; for (const k of Object.keys(P.sounds)) { const x = samplesOf(k); if (x) o.sounds[P.sounds[k]] = x; }
    if (S.sounds.music === 'none') o.menuMusic = false;
    if (S.versionText) o.version = S.versionText; else o.defaultVersion = K.versionLabel;
    o.project = project();
    if (S.settings.join() !== settingsKeys().join()) o.settings = S.settings;
    for (const [k, v] of Object.entries(S.defaults)) if (v !== base.getDefault(k) && (k !== 'askPrint' || S.askPrint)) o.defaults[k] = v;
    return o;
  }
  const build = () => K.build(orig, P, options());

  // --- preview: always rendered from the finished firmware
  const jpegUrl = (b) => URL.createObjectURL(new Blob([b], { type: 'image/jpeg' }));
  async function drawJpeg(bytes, w = 320, hh = 240, y = 0) { ctx.drawImage(await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' })), 0, y, w, hh); }
  function drawText(fw, codes, x, y, color, right) {
    const g = codes.map((c) => fw.glyph(c)); if (right) x -= g.reduce((s, q) => s + q.width, 0);
    ctx.fillStyle = `rgb(${color})`;
    for (const q of g) { const bw = (q.width + 7) >> 3; for (let r = 0; r < q.height; r++) for (let c = 0; c < q.width; c++) if (fw.bytes[q.offset + r * bw + (c >> 3)] >> (7 - (c & 7)) & 1) ctx.fillRect(x + c, y + r, 1, 1); x += q.width; }
  }
  /** Elements of a window from the finished firmware. icons: { id: number }, texts: { id: text }, bars: { id: 0 to 1 } */
  /** icons: { id: icon, 0 = the one in the layout } */
  function drawWindow(fw, f, icons, texts, bars = {}) {
    for (let k = 1; k < f.entries + 4; k++) {
      const o = f.descriptor + k * f.entry; if (!fw.u32(o)) break;
      const id = fw.u16(o + 4), x = fw.u16(o + 8), y = fw.u16(o + 10), w = fw.u16(o + 12), hh = fw.u16(o + 14), back = fw.bytes[o + 26], rgb = (c) => `rgb(${fw.color(c)})`;
      if (icons[id] !== undefined) {
        if (back < 254) { ctx.fillStyle = rgb(back); ctx.fillRect(x, y, w, hh); }
        const c = fw.icon(icons[id] || fw.u32(o + 20) & 255), at = fw.bytes[o + 24], ox = at === 1 ? x : at === 4 ? x + w - c.width : x + Math.trunc((w - 1 - c.width) / 2), oy = y + Math.trunc((hh - 1 - c.height) / 2); // rounded like the camera does
        for (let i = 0; i < c.width * c.height; i++) { const v = fw.bytes[c.offset + i]; if (v !== P.icons.transparent) { ctx.fillStyle = rgb(v); ctx.fillRect(ox + i % c.width, oy + Math.floor(i / c.width), 1, 1); } }
      } else if (texts[id] !== undefined) {
        if (back < 254) { ctx.fillStyle = rgb(back); ctx.fillRect(x, y, w, hh); }
        const align = fw.bytes[o + 32]; ctx.fillStyle = rgb(fw.bytes[o + 36]); ctx.font = '600 17px Poppins, "Trebuchet MS", sans-serif'; ctx.textAlign = { 2: 'center', 4: 'right' }[align] || 'left';
        ctx.fillText(texts[id], align === 2 ? x + w / 2 : align === 4 ? x + w : x, y + hh / 2 + 6, w); ctx.textAlign = 'left';
      } else if (bars[id] !== undefined) { ctx.fillStyle = rgb(back); ctx.fillRect(x, y, w, hh); ctx.fillStyle = rgb(fw.bytes[o + 36]); ctx.fillRect(x, y, Math.round(w * bars[id]), hh); }
    }
  }
  /** What can be stepped through with the arrows below the preview */
  const steps = () => (preview === 'gallery' || preview === 'torch' ? 2 : preview === 'music' ? (S.simpleMusic ? 4 : 2) : preview === 'maze' ? 24 : preview === 'video' && S.simpleVideo && S.videoExpert ? 9 : preview === 'photo' && S.simplePhotoMode && S.photoExpert && S.frames.length ? S.frames.length + 1 : 0);
  let ticket = 0, drawing = Promise.resolve();
  /** One preview after the other, so that a slow older one never covers a newer one */
  function redraw() { const me = ++ticket; drawing = drawing.then(() => (me === ticket ? draw() : null)).catch(console.error); return drawing; }
  function drawMaze(fw) {
    const im = ctx.createImageData(320, 240); K.mazeScreen(fw, 777000, page, page % 3, 320, 240).forEach((v, i) => im.data.fill(v, i * 4, i * 4 + 3)); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
    ctx.putImageData(im, 0, 0);
    if (S.appIcons) drawWindow(fw, { descriptor: P.apps.maze.descriptor, entry: 40, entries: 8 }, { 0: 0 }, {});
  }
  async function draw() {
    const err = document.getElementById('err'), dl = document.getElementById('download');
    let bytes; try { bytes = build(); err.textContent = ''; } catch (e) { err.textContent = !K.menuSizes.includes(S.menu.length) ? L(`Das Hauptmenü hat ${S.menu.length} Einträge. Möglich sind 2 bis 6.`, `The main menu has ${S.menu.length} entries. 2 to 6 are possible.`) : e.code === 'FULL' ? L('Der Speicher der Kamera ist voll. Bitte wähle weniger Ausmalbilder aus.', 'The camera memory is full. Please select fewer coloring pages.') : e.message; if (dl) dl.disabled = true; return; }
    if (dl) dl.disabled = !document.getElementById('agree').checked;
    const fw = new K.Firmware(bytes, P), lang = S.defaults.language;
    canvas.setAttribute('aria-label', `${L('Vorschau', 'Preview')}: ${preview}`);
    if (preview === 'boot') await drawJpeg(fw.resourceBytes(P.res.boot));
    else if (preview === 'shutdown') await drawJpeg(fw.resourceBytes(P.res.shutdown));
    else if (preview === 'coloring') { const jpeg = S.coloring ? fw.coloringPage(page % Math.max(1, S.coloring.keep.length + S.coloring.own.length)) : fw.resourceBytes(P.coloring.first + page % P.coloring.count); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 320, 240); await drawJpeg(jpeg, 320, 180, 30); drawWindow(fw, { descriptor: P.apps.coloring.descriptor, entry: 40, entries: 8 }, { 0: 0 }, {}); }
    else if (preview === 'maze') drawMaze(fw);
    else if (preview === 'torch') await drawJpeg(fw.resourceBytes(page % 2 ? P.torch.on : P.torch.off));
    else if (preview === 'usb' || preview === 'lowBattery') await drawJpeg(fw.resourceBytes(P.res[preview]));
    else if (preview === 'charge') {
      const b = P.chargeBar; await drawJpeg(fw.resourceBytes(P.res.charge));
      ctx.drawImage(await createImageBitmap(new Blob([fw.resourceBytes(P.res.chargeBar)])), 0, 0, 80, b.height, b.x, b.y, 80, b.height);
    } else if (preview === 'photo') {
      K.theme.scene(ctx); const f = P.photo, frame = steps() && S.frames[page % steps() - 1];
      if (frame) { // as the camera does it: dark is transparent
        const b = await createImageBitmap(new Blob([frame.jpeg], { type: 'image/jpeg' })), px = paint(320, 240, (x) => x.drawImage(b, 0, 0)), d = px.getImageData(0, 0, 320, 240);
        for (let i = 0; i < d.data.length; i += 4) if (.299 * d.data[i] + .587 * d.data[i + 1] + .114 * d.data[i + 2] < P.frames.black) d.data[i + 3] = 0;
        px.putImageData(d, 0, 0); ctx.drawImage(px.canvas, 0, 0);
      }
      for (let k = 1; k < f.entries; k++) {
        const o = f.descriptor + k * f.entry; if (!fw.u32(o)) break; const id = fw.u16(o + 4), x = fw.u16(o + 8), y = fw.u16(o + 10), w = fw.u16(o + 12), hh = fw.u16(o + 14);
        const ic = { 0: fw.u32(o + 20) & 255, 1: 0x13, 9: 0x07, 19: { 0xb4: P.icons.printer[0], 0xb3: P.icons.printer[1], 0x38: P.icons.printer[1] }[S.defaults.printMode], 21: S.defaults.flash === 9 ? P.icons.flashOn : P.icons.flashOff }[id];
        if (ic !== undefined) { const c = fw.icon(ic), ox = x + ((w - c.width) >> 1), oy = y + ((hh - c.height) >> 1); for (let i = 0; i < c.width * c.height; i++) { const v = fw.bytes[c.offset + i]; if (v !== P.icons.transparent) { ctx.fillStyle = `rgb(${fw.color(v)})`; ctx.fillRect(ox + i % c.width, oy + Math.floor(i / c.width), 1, 1); } } }
        const t = { 4: '1234', 5: '1x', 6: '2026-12-24 12:00', 8: '1.0X' }[id];
        if (t) { ctx.fillStyle = '#fff'; ctx.font = '15px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(t, x + 4, y + 18); }
        if (id >= 11 && id <= 18) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(w, hh); ctx.stroke(); }
      }
    } else if (preview === 'gallery') { // a photo, then a video; 16:9 like on the camera
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 320, 240); ctx.drawImage(paint(320, 240, (x) => K.theme.scene(x)).canvas, 0, 30, 320, 180);
      drawWindow(fw, P.pictures, { 0: 0, 1: 0x13, 10: 0x07, ...(page % 2 && { [P.pictures.play.id]: 0 }) }, { 4: page % 2 ? '0004/0012' : '0003/0012' });
    } else if (preview === 'video') {
      K.theme.scene(ctx); const n = steps() ? page % 9 : 0, v = P.video, text = (id) => fw.text(lang === 1 ? 0 : lang, id), icons = { 0: 0, 1: 0x13, 3: 0x16, 4: 0x11, 11: 0x07, 21: P.icons.flashOn }, texts = { 5: '00:12' };
      if (n) { icons[23] = n % 3 === 1 ? v.icons.slow : n % 3 === 2 ? v.icons.fast : v.icons.none; texts[24] = n % 3 ? text(n % 3 === 1 ? 0x95 : 0x96) : ''; texts[22] = text(v.effects[n - 1]); }
      drawWindow(fw, v, icons, texts);
    } else if (preview === 'music' && S.simpleMusic && page % 4 > 1) { // list of songs, on the current song and on another one
      const g = P.songs, f = { ...g, entries: 6 }, l = lang === 1 ? 0 : lang, sel = page % 4 === 2 ? 2 : 0, titles = ui === 'de' ? ['Alle meine Entchen', 'Bruder Jakob', 'Der Regenbogenfisch', 'Backe, backe Kuchen', 'Schlaflied'] : ['Twinkle Twinkle', 'Old MacDonald', 'The rainbow fish', 'Wheels on the Bus', 'Lullaby'], rgb = (c) => `rgb(${fw.color(c)})`;
      ctx.fillStyle = rgb(P.extraColors.blush); ctx.fillRect(0, 0, 320, 240);
      drawWindow(fw, f, { 5: g.icons.note, 6: 0x07 }, { 1: fw.text(l, g.title), 7: fw.text(l, g.hint) });
      titles.forEach((t, i) => {
        const y = 39 + i * 35, on = i === sel; if (on) { ctx.fillStyle = rgb(P.extraColors.pink); ctx.fillRect(0, y, 320, 34); }
        ctx.fillStyle = rgb(on ? 252 : P.extraColors.ink); ctx.font = '600 17px Poppins, "Trebuchet MS", sans-serif'; ctx.fillText(t, 45, y + 23);
        if (i !== 2) { ctx.fillText(String(i + 1), 15, y + 23); return; }
        const c = fw.icon(on ? g.icons.barsLight : g.icons.bars); for (let k = 0; k < c.width * c.height; k++) { const v = fw.bytes[c.offset + k]; if (v !== P.icons.transparent) { ctx.fillStyle = rgb(v); ctx.fillRect(k % c.width, y + 2 + Math.floor(k / c.width), 1, 1); } }
      });
    } else if (preview === 'music') {
      const u = P.music, icons = { 0: 0, 1: 0x13, 3: u.icons.volume, 6: 0x07 }; await drawJpeg(fw.resourceBytes(u.image)); if (page % 2) icons[18] = u.icons.play;
      drawWindow(fw, u, icons, { 4: '6', 5: '3/12', 7: S.simpleMusic ? L('Der Regenbogenfisch', 'The rainbow fish') : undefined, 8: '01:12', 9: '03:05' }, { 10: .39 });
    } else if (preview === 'menu') {
      sel = Math.min(sel, S.menu.length - 1); await drawJpeg(fw.resourceBytes(fw.u32(P.mainMenu.table + sel * 8)));
      if (!S.menuChanged) [0xb9, 0xb8, 0xbb, 0xba, 0xbd, 0xb7].forEach((id, i) => { const s = fw.stringEntry(lang, id); drawText(fw, fw.codes(lang, id), Math.round(5 + (i % 3) * 102.5 + (106 - s.width) / 2), 108 + (i > 2 ? 107 : 0), fw.color(P.textColors.normal)); });
    } else {
      const items = fw.settingsItems(), n = P.settings.perPage; page = Math.min(page, Math.ceil(items.length / n) - 1);
      await drawJpeg(fw.resourceBytes(P.res.settingsBg));
      items.slice(page * n, page * n + n).forEach((it, i) => {
        const y = 38 + i * 34, on = i === 0; if (on) { ctx.fillStyle = `rgb(${fw.color(S.themed ? P.extraColors.accent : P.colors.highlight)})`; ctx.fillRect(9, y, 301, 33); }
        const col = fw.color(S.themed ? (on ? P.textColors.normal : P.extraColors.ink) : on ? P.textColors.selected : P.textColors.normal); drawText(fw, fw.codes(lang, it.string), 14, y + 4, col);
        const d = Object.entries(P.defaults).find(([k, v]) => (it.options ? v.key === it.config : (k === 'volume' && it.string === 0x93) || (k === 'brightness' && it.string === 0x94)));
        if (d) drawText(fw, fw.codes(lang, fw.getDefault(d[0])), 294, y + 4, col, true);
      });
    }
  }

  // --- colour of the camera
  const COLOR_NAMES = { classic: ['Bunt', 'Colourful'], blue: ['Hellblau', 'Light blue'], green: ['Hellgrün', 'Light green'], pink: ['Rosa', 'Pink'], purple: ['Violett', 'Purple'], gray: ['Dunkelgrau', 'Dark gray'] };
  // --- design: buttons with a small picture of the main menu
  const DESIGN_NAMES = { calm: ['Ruhig', 'Calm'], animals: ['Tierbande', 'Animal friends'], monsters: ['Klecks-Monster', 'Blob monsters'], paper: ['Bastelpapier', 'Paper craft'], pixel: ['Pixel-Spiel', 'Pixel game'] };
  const thumbs = {};
  /** Leaves this design selected for drawing */
  function thumb(design, color) {
    K.theme.use({ design, color });
    return thumbs[`${design} ${color} ${ui}`] ??= paint(320, 240, (x) => K.theme.menu(x, ['photo', 'gallery', 'coloring', 'settings'], CAPTIONS[ui === 'de' ? 3 : 0], 0)).canvas.toDataURL();
  }
  function designRow() {
    const pictures = Object.fromEntries(Object.keys(DESIGN_NAMES).map((k) => [k, thumb(k, S.color)])); K.theme.use(S);
    return h('div', { className: 'set', 'data-title': 'Design' }, h('h3', {}, 'Design'), h('p', {}, L('So sehen Menü, Startbild und die anderen Bildschirme aus. In die Kamera kommt nur das ausgewählte Design.', 'The look of the menu, the start picture and the other screens. Only the selected design gets into the camera.')),
      h('div', { className: 'designs', role: 'group', 'aria-label': 'Design' }, Object.entries(DESIGN_NAMES).map(([k, n]) => h('button', { type: 'button', 'aria-pressed': String(S.design === k), onclick: () => { S.design = k; if (preview !== 'boot') preview = 'menu'; changed(); } }, h('img', { src: pictures[k], alt: '', width: 320, height: 240 }), L(...n)))));
  }
  function colorRow() {
    return h('div', { className: 'set', 'data-title': L('Farbe der Kamera', 'Colour of the camera') }, h('h3', {}, L('Farbe der Kamera', 'Colour of the camera')), h('p', {}, L('Die Figur und die Hintergründe passen sich an. Die Menüfelder behalten ihre Farben.', 'The mascot and the backgrounds follow it. The menu buttons keep their colours.')),
      h('div', { className: 'row', role: 'group', 'aria-label': L('Farbe der Kamera', 'Colour of the camera') }, Object.entries(K.theme.cameraColors).map(([k, c]) => h('button', { type: 'button', className: 'swatch', 'aria-pressed': String(S.color === k), onclick: () => { S.color = k; if (preview !== 'boot') preview = 'menu'; changed(); } }, h('span', { style: k === 'classic' ? 'background:conic-gradient(#cc8570 25%,#6694ad 0 50%,#998fad 0 75%,#80a178 0)' : `background:${c}` }), L(...COLOR_NAMES[k])))));
  }

  // --- views
  const changed = () => { render(); };
  const opened = new Set();
  /** One setting: title and control, one short sentence, details on request. */
  const row = (title, control, short, more) => h('div', { className: 'set', 'data-title': title }, h('label', { className: 'set-head' }, h('b', {}, title), control), short && h('p', {}, short),
    more && h('details', { open: opened.has(title), ontoggle: (e) => opened[e.target.open ? 'add' : 'delete'](title) }, h('summary', {}, L('Mehr dazu', 'More about this')), h('p', {}, more)));
  const onoff = (checked, set, props = {}) => h('input', { type: 'checkbox', className: 'switch', checked, ...props, onchange: (e) => { set(e.target.checked); changed(); } });
  /** switch for an option that is on or off; view: what the preview shows afterwards */
  const toggle = (key, title, view, short, more) => row(title, onoff(S[key], (v) => { S[key] = v; if (view) { preview = view; page = 0; } }), short, more);
  const select = (options, value, set) => h('select', { onchange: (e) => { set(e.target.value); changed(); } }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)));
  const field = (title, value, set, max, short) => row(title, h('input', { type: 'text', value, maxLength: max || 40, onchange: (e) => { set(e.target.value); changed(); } }), short);
  const move = (a, i, d) => { [a[i], a[i + d]] = [a[i + d], a[i]]; changed(); };
  function orderList(all, active, onToggle, locked = []) {
    return h('ul', { className: 'list' }, [...active, ...all.filter((k) => !active.includes(k))].map((k) => {
      const i = active.indexOf(k), on = i >= 0;
      return h('li', {}, h('label', {}, h('input', { type: 'checkbox', checked: on, disabled: locked.includes(k), onchange: () => { onToggle(k, on); changed(); } }), h('img', { src: appIcon(k), alt: '', width: 32, height: 32 }), name(k)),
        on && h('button', { type: 'button', disabled: i === 0, 'aria-label': `${name(k)} ${L('nach oben', 'up')}`, onclick: () => move(active, i, -1) }, '↑'),
        on && h('button', { type: 'button', disabled: i === active.length - 1, 'aria-label': `${name(k)} ${L('nach unten', 'down')}`, onclick: () => move(active, i, 1) }, '↓'));
    }));
  }
  const setLanguage = (v) => { S.defaults.language = v; if (textLang !== 1) textLang = v === 1 ? 0 : v; };
  const valueSelect = (k) => h('select', { 'aria-label': `${name(k)}: ${L('Wert', 'value')}`, onchange: (e) => { const v = +e.target.value; if (k === 'language') setLanguage(v); else S.defaults[k] = v; changed(); } },
    P.defaults[k].options.map((v) => h('option', { value: v, selected: v === S.defaults[k] }, optionText(k, v))));
  /** Every setting once: the ticked ones are in the camera menu, the others keep the value chosen here. */
  function settingsSection() {
    const shown = S.settings, hidden = settingsKeys().filter((k) => !shown.includes(k)), last = shown.length - 1;
    const NOTES = { clock: L('stellt man auf der Kamera', 'set on the camera'), format: L('löscht alle Bilder', 'deletes all pictures'), reset: L('auf die Werte von hier', 'to the values chosen here'), version: L('immer im Menü', 'always in the menu') };
    const tick = (k, on) => {
      if (on) S.settings = shown.filter((x) => x !== k); else S.settings = shown[last] === 'version' ? [...shown.slice(0, -1), k, 'version'] : [...shown, k]; // "Version" stays last
      preview = 'settings'; page = 0; changed();
    };
    const line = (k, i, on) => h('li', {}, h('label', {}, h('input', { type: 'checkbox', checked: on, disabled: P.settings.required.includes(k), onchange: () => tick(k, on) }), h('span', {}, name(k), ['resolution', 'loop'].includes(k) && h('small', {}, L(' (nur Video)', ' (video only)')))),
      P.defaults[k] ? valueSelect(k) : h('small', { className: 'fixed' }, on || k === 'clock' ? NOTES[k] : L('nicht verfügbar', 'not available')),
      h('button', { type: 'button', disabled: !on || i === 0, 'aria-label': `${name(k)} ${L('nach oben', 'up')}`, onclick: () => move(shown, i, -1) }, '↑'),
      h('button', { type: 'button', disabled: !on || i === last, 'aria-label': `${name(k)} ${L('nach unten', 'down')}`, onclick: () => move(shown, i, 1) }, '↓'));
    const noClock = !shown.includes('clock') && (shown.includes('dateStamp') || S.defaults.dateStamp === 9);
    return [h('p', {}, L('Angehakte Punkte stehen im Kameramenü. Alles andere behält fest den Wert, den du hier wählst.', 'Ticked entries are in the camera menu. Everything else keeps the value you choose here.')),
      h('h3', {}, L('Im Menü, mit Startwert', 'In the menu, with start value')), h('ul', { className: 'list settings' }, shown.map((k, i) => line(k, i, true))),
      hidden.length > 0 && [h('h3', {}, L('Nicht im Menü, fester Wert', 'Not in the menu, fixed value')), h('ul', { className: 'list settings' }, hidden.map((k) => line(k, -1, false)))],
      noClock && h('p', { className: 'warn', role: 'status' }, L('Ohne „Uhrzeit“ im Menü lässt sich das Datum auf der Kamera nicht stellen. Auf den Bildern kann dann ein falsches Datum stehen.', 'Without "Clock" in the menu the date cannot be set on the camera. Pictures may then show a wrong date.')),
      S.themed && field(L('Überschrift der Einstellungen', 'Settings title'), word('settings'), setWord('settings'), 24),
      field(L('Angezeigte Version', 'Version shown'), S.versionText || K.versionLabel, (v) => { v = v.replace(/[^\x20-\x7e]/g, '').trim(); S.versionText = v === K.versionLabel ? '' : v; }, P.versionWindow.maxLength, L(`Steht unter „Version“ in der ersten Zeile, darunter bleibt ${P.id}. Keine Umlaute möglich.`, `First line under "Version", ${P.id} stays below it. Plain letters only.`))];
  }
  const input = (label, value, set, max) => h('label', { className: 'field' }, h('span', {}, label), h('input', { type: 'text', value, maxLength: max || 40, onchange: (e) => { set(e.target.value); changed(); } }));

  function pickImage(id, w, hh) {
    const f = h('input', { type: 'file', accept: 'image/*', onchange: async () => {
      if (!f.files[0]) return;
      try {
        const b = await createImageBitmap(f.files[0]);
        const x = paint(w, hh, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); const contain = hh === 360, s = Math[contain ? 'min' : 'max'](w / b.width, hh / b.height); c.drawImage(b, (w - b.width * s) / 2, (hh - b.height * s) / 2, b.width * s, b.height * s); });
        S.images[id] = K.encodeJpegToFit(x.getImageData(0, 0, w, hh).data, w, hh, w > 320 ? 42000 : 26000).jpeg; changed();
      } catch { document.getElementById('err').textContent = `${L('Dieses Bild lässt sich nicht verwenden', 'This image cannot be used')}: ${f.files[0].name}`; }
    } });
    return f;
  }
  function imageCard(id, label, w, hh) {
    const f = pickImage(id, w, hh), bytes = S.images[id] || (S.themed && id < 20 ? null : base.resourceBytes(id));
    const src = bytes ? jpegUrl(bytes) : paint(320, 240, (x) => (id === P.res.boot ? drawBoot(x) : K.theme.shutdown(x, word('shutdown')))).canvas.toDataURL();
    return h('figure', {}, h('img', { src, alt: label, loading: 'lazy' }), h('figcaption', {}, label), f,
      h('button', { type: 'button', onclick: () => f.click() }, L('Ersetzen', 'Replace')), S.images[id] && h('button', { type: 'button', onclick: () => { delete S.images[id]; changed(); } }, L('Zurücksetzen', 'Reset')));
  }
  const save = (bytes, file) => { const u = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' })); h('a', { href: u, download: file }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  async function ownPages(files, add, rerender = true) {
    for (const f of files) {
      try {
        const b = await createImageBitmap(f), s = Math.min(640 / b.width, 360 / b.height);
        const px = paint(640, 360, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 360); x.imageSmoothingQuality = 'high'; x.drawImage(b, (640 - b.width * s) / 2, (360 - b.height * s) / 2, b.width * s, b.height * s); }).getImageData(0, 0, 640, 360).data;
        add({ name: f.name, jpeg: K.encodeJpeg(px, 640, 360, 60) });
      } catch { document.getElementById('err').textContent = `${L('Dieses Bild lässt sich nicht verwenden', 'This image cannot be used')}: ${f.name}`; }
    }
    if (rerender) changed();
  }
  // --- the areas on the left
  const GLYPHS = { look: 'M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2-6 6-11z', power: 'M12 3v8M6.5 6.5a8 8 0 1 0 11 0', menu: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', print: 'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z', sounds: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12', settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6', texts: 'M4 6h16M12 6v13M9 19h6', finish: 'M12 3v12M7 10l5 5 5-5M4 20h16' };
  const icons = {};
  function appIcon(k) {
    if (GLYPHS[k]) return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -5 34 34"><rect x="-5" y="-5" width="34" height="34" rx="8.5" fill="#737d87"/><path d="${GLYPHS[k]}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`)}`;
    return icons[`${S.design} ${k}`] ??= paint(32, 32, (x) => K.theme.icon(x, 'app', k)).canvas.toDataURL();
  }
  const inMenu = (k) => S.menu.includes(k);
  const AREAS = {
    look: { title: ['Aussehen', 'Look'], lead: ['Womit fängst du an, und welche Farbe passt zu deiner Kamera?', 'Where do you start, and which colour matches your camera?'], views: ['menu', 'boot', 'settings'], body: lookArea },
    power: { title: ['Ein- und Ausschalten', 'Power on and off'], lead: ['Was die Kamera beim Starten, Ausschalten und Laden zeigt.', 'What the camera shows when starting, switching off and charging.'], views: ['boot', 'shutdown', 'charge', 'lowBattery', 'usb'], body: powerArea },
    menu: { title: ['Hauptmenü', 'Main menu'], lead: ['Welche Apps dein Kind sieht, und in welcher Reihenfolge.', 'Which apps your child sees, and in which order.'], views: ['menu'], body: menuArea },
    photo: { title: NAMES.photo, lead: ['So fotografiert dein Kind.', 'How your child takes photos.'], views: ['photo', 'menu'], body: photoArea, app: true },
    gallery: { title: NAMES.gallery, lead: ['Hier sieht man die eigenen Fotos und Videos an.', 'This is where photos and videos are viewed.'], views: ['gallery', 'menu'], body: galleryArea, app: true },
    video: { title: NAMES.video, lead: ['So filmt dein Kind.', 'How your child records videos.'], views: ['video', 'menu'], body: videoArea, app: true },
    music: { title: NAMES.music, lead: ['Spielt MP3-Dateien von der SD-Karte.', 'Plays MP3 files from the SD card.'], views: ['music', 'menu'], body: musicArea, app: true },
    coloring: { title: NAMES.coloring, lead: ['Bilder zum Ausdrucken und Ausmalen.', 'Pictures to print and color.'], views: ['coloring', 'menu'], body: coloringArea, app: true },
    maze: { title: NAMES.maze, lead: ['Die Kamera erfindet immer neue Labyrinthe zum Ausdrucken.', 'The camera makes up new mazes to print, again and again.'], views: ['maze', 'menu'], body: mazeArea, app: true },
    torch: { title: NAMES.torch, lead: ['Das weiße Licht der Kamera als kleine Lampe im Dunkeln.', 'The white light of the camera as a small lamp in the dark.'], views: ['torch', 'menu'], body: torchArea, app: true },
    print: { title: ['Drucken', 'Printing'], lead: ['Wann und wie die Kamera druckt.', 'When and how the camera prints.'], views: ['photo', 'settings'], body: printArea },
    sounds: { title: ['Töne', 'Sounds'], lead: ['Eigene Töne als WAV oder MP3. Zu lange Töne werden gekürzt.', 'Your own sounds as WAV or MP3. Sounds that are too long are cut.'], views: ['menu'], body: soundRows },
    settings: { title: NAMES.settings, lead: ['Was man auf der Kamera selbst verstellen kann.', 'What can be changed on the camera itself.'], views: ['settings', 'menu'], body: settingsSection },
    texts: { title: ['Sprache und Texte', 'Language and texts'], lead: ['Die Sprache der Kamera und jeder einzelne Text.', 'The camera language and every single text.'], views: ['settings', 'menu'], body: textsArea },
    finish: { title: ['Fertigstellen', 'Finish'], lead: ['Firmware herunterladen und auf die Kamera spielen.', 'Download the firmware and install it on the camera.'], views: ['menu', 'photo', 'settings'], body: finishArea },
  };
  const GROUPS = [[['Kamera', 'Camera'], ['look', 'power', 'menu']], [['Apps', 'Apps'], ['photo', 'gallery', 'video', 'music', 'coloring', 'maze', 'torch']], [['Allgemein', 'General'], ['print', 'sounds', 'settings', 'texts']]];
  let area = 'look';
  const ready = (view) => !['maze', 'torch'].includes(view) || (S.menuChanged && inMenu(view)); // these two only exist in a changed menu
  function go(to, view) {
    area = to; page = 0; preview = view || AREAS[to].views[0]; if (!ready(preview)) preview = 'menu';
    render(); const t = app.querySelector('.panel h2'); t.focus({ preventScroll: true });
    if (app.querySelector('.layout').getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
  }
  const link = (to, text) => h('button', { type: 'button', className: 'link', onclick: () => go(to) }, text);

  const state = () => JSON.stringify(project());
  let template = '';
  function useTemplate(make) {
    if (state() !== template && !confirm(L('Dabei gehen alle Änderungen verloren, die du hier gemacht hast. Trotzdem neu anfangen?', 'All the changes you made here will be lost. Start over anyway?'))) return;
    S = make(); template = state(); preview = 'menu'; changed();
  }
  function lookArea() {
    return [
      h('div', { className: 'set', 'data-title': L('Vorlage', 'Template') }, h('h3', {}, L('Vorlage', 'Template')), h('p', {}, L('Setzt alle Bereiche auf einmal. Danach kannst du jede Einzelheit ändern.', 'Sets all areas at once. You can change every detail afterwards.')),
        h('div', { className: 'row' }, h('button', { type: 'button', onclick: () => useTemplate(calm) }, L('Ruhiges Kinder-Design', 'Calm kids theme')), !custom && h('button', { type: 'button', onclick: () => useTemplate(original) }, L('Wie im Original', 'As in the original')))),
      S.themed && designRow(),
      S.themed && colorRow(),
      toggle('font', L('Runde Schrift', 'Round font'), 'settings', L('Freundlichere Buchstaben in allen Texten (Poppins).', 'Friendlier letters in all texts (Poppins).'))];
  }
  function powerArea() {
    const lost = S.bootText === 'lost', boot = (set) => (v) => { set(v.trim()); preview = 'boot'; };
    const childName = [(!lost || S.nameOff) && field(L('Name des Kindes', 'Name of the child'), S.childName, (v) => { S.childName = v.trim(); preview = lost ? 'shutdown' : 'boot'; }, 16, lost ? L('Freiwillig. Die Kamera verabschiedet sich dann mit Namen.', 'Optional. The camera then says goodbye by name.') : L('Freiwillig. Die Kamera begrüßt dein Kind dann mit Namen.', 'Optional. The camera then greets your child by name.')),
      S.childName && toggle('nameOff', L('Name auch beim Ausschalten', 'Name also when switching off'), 'shutdown')];
    return [S.themed && [
      h('div', { className: 'set', 'data-title': L('Text im Startbild', 'Text in the start picture') }, h('div', { className: 'set-head' }, h('b', {}, L('Text im Startbild', 'Text in the start picture')), h('div', { className: 'lang', role: 'group', 'aria-label': L('Text im Startbild', 'Text in the start picture') }, [['greeting', L('Begrüßung', 'Greeting')], ['lost', 'Lost & Found']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(S.bootText === k), onclick: () => { S.bootText = k; preview = 'boot'; changed(); } }, t)))),
        h('p', {}, lost ? L('Zeigt einen Kontakt, falls die Kamera verloren geht.', 'Shows a contact in case the camera gets lost.') : L('Begrüßt dein Kind, auf Wunsch mit Namen.', 'Greets your child, by name if you like.'))),
      lost && S.images[P.res.boot] && h('p', { className: 'set', role: 'status' }, L('Du verwendest ein eigenes Startbild. Darauf erscheint dieser Text nicht. Setze das Bild unten zurück oder schreib den Kontakt selbst ins Bild.', 'You use your own start picture. This text does not appear on it. Reset the picture below or write the contact into your picture.')),
      !lost && [...childName, field(L('Text beim Einschalten', 'Power-on text'), word('boot'), (v) => { setWord('boot')(v); preview = 'boot'; }, 24)],
      lost && [field(L('Überschrift', 'Heading'), lostTitle(), boot((v) => { S.lostTitle = v === LOST[S.defaults.language] ? '' : v; }), 30),
        field(L('Kontakt', 'Contact'), S.lostContact, boot((v) => { S.lostContact = v; }), 30, L('Zum Beispiel die Telefonnummer der Eltern. Jeder, der die Kamera einschaltet, kann sie lesen. Sie steht auch in der fertigen Datei.', 'For example the phone number of the parents. Everyone who switches the camera on can read it. It is also part of the finished file.'))]],
      row(L('Startbild länger zeigen', 'Show the start picture longer'), select([0, 2, 3, 5].map((n) => [String(n), n ? L(`${n} Sekunden`, `${n} seconds`) : L('Aus', 'Off')]), String(startWait()), (v) => { S.startWait = +v; }), L('Die Kamera ist dann entsprechend später bereit.', 'The camera is ready that much later.')),
      startRow(), S.themed && [
      lost && childName, field(L('Text beim Ausschalten', 'Power-off text'), word('shutdown'), (v) => { setWord('shutdown')(v); preview = 'shutdown'; }, 24), field(L('Text bei leerem Akku', 'Low battery text'), word('lowBattery'), (v) => { setWord('lowBattery')(v); preview = 'lowBattery'; }, 24)],
      row(L('Ladeanimation', 'Charging animation'), select([[4, L('wie im Original', 'as in the original')], [2, L('ruhig, halb so schnell', 'calm, half speed')]], S.chargeStep, (v) => { S.chargeStep = +v; preview = 'charge'; })),
      h('div', { className: 'set', 'data-title': L('Eigene Bilder', 'Your own images') }, h('h3', {}, L('Eigene Bilder', 'Your own images')), h('p', {}, L('Werden automatisch zugeschnitten und verkleinert.', 'They are cropped and resized automatically.')),
        h('div', { className: 'images' }, imageCard(P.res.boot, L('Einschalten', 'Power on'), 320, 240), imageCard(P.res.shutdown, L('Ausschalten', 'Power off'), 320, 240)))];
  }
  function menuArea() {
    return [
      !K.menuSizes.includes(S.menu.length) && h('p', { className: 'warn', role: 'status' }, L(`Gerade sind es ${S.menu.length} Einträge. Möglich sind 2 bis 6. Bitte ändere die Auswahl.`, `There are ${S.menu.length} entries now. 2 to 6 are possible. Please change the selection.`)),
      h('div', { className: 'set', 'data-title': L('Einträge und Reihenfolge', 'Entries and order') }, h('h3', {}, L('Einträge und Reihenfolge', 'Entries and order')), h('p', {}, L('2 bis 6 Einträge. „Einstellungen“ ist immer dabei.', '2 to 6 entries. "Settings" is always included.')),
        orderList(P.mainMenu.tasks.map((t) => t.key), S.menu, (k, on) => { S.menuChanged = true; preview = 'menu'; S.menu = on ? S.menu.filter((x) => x !== k) : [...S.menu, k]; }, ['settings'])),
      row(L('Ausgewählter Eintrag', 'Selected entry'), select([['color', L('farbig, der Rest grau', 'coloured, the rest gray')], [500, L('Rahmen, blinkt schnell', 'frame, blinks fast')], [800, L('Rahmen, blinkt mittel', 'frame, blinks medium')], [1200, L('Rahmen, blinkt langsam', 'frame, blinks slowly')]], S.menuColored ? 'color' : S.blink, (v) => { S.menuColored = v === 'color'; if (S.menuColored) S.menuChanged = true; else S.blink = +v; preview = 'menu'; }), L('Woran man erkennt, was gerade ausgewählt ist. Im Original blinkt der Rahmen schnell.', 'Shows what is currently selected. In the original, the frame blinks fast.')),
      toggle('appIcons', L('Symbol der App oben links', 'Symbol of the app at the top left'), 'photo', L('In jeder App sieht man klein, wo man gerade ist.', 'Every app shows in small where you are.'), L('Gilt für Foto, Video, Musik, „Meine Bilder“, Ausmalen und Labyrinth. Das Symbol wird nicht mitgedruckt.', 'For photo, video, music, "My pictures", coloring and the maze. The symbol is not printed.')),
      S.menuChanged && h('div', { className: 'set', 'data-title': L('Beschriftung', 'Labels') }, h('h3', {}, L('Beschriftung', 'Labels')), h('p', {}, L('So heißen die Einträge auf der Kamera.', 'The names of the entries on the camera.')), S.menu.map((k) => input(name(k), labels()[k], setWord(k), 18)))];
  }
  const startRow = () => row(L('Nach dem Einschalten', 'After power-on'), select([['menu', L('Hauptmenü', 'main menu')], ['photo', L('Kamera', 'camera')]], S.startInPhotoMode ? 'photo' : 'menu', (v) => { S.startInPhotoMode = v === 'photo'; }), L('Was nach dem Startbild erscheint.', 'What appears after the start picture.'), L('Mit „Kamera“ kann man sofort fotografieren. Die Zurück-Taste führt wie gewohnt ins Hauptmenü.', 'With "camera", you can take photos right away. The back button leads to the main menu as usual.'));
  function photoArea() {
    return [
      toggle('simplePhotoMode', L('Einfacher Fotomodus', 'Simple photo mode'), 'photo', L('Nur Blitz, Zoom und Akku auf dem Display.', 'Only flash, zoom and battery on the display.'), L('Belichtung, Weißabgleich und Bildformat sind dann nicht mehr erreichbar. Ist automatisches Drucken an, erscheint das Druckersymbol. Im ruhigen Kinder-Design ist das Blitz-Symbol nur zu sehen, wenn der Blitz an ist.', 'Exposure, white balance and aspect ratio are no longer available. The printer symbol appears while automatic printing is on. In the calm design, the flash symbol is only shown while the flash is on.')),
      row(L('Blitz beim Einschalten', 'Flash after power-on'), valueSelect('flash'), L('Damit startet die Kamera jedes Mal.', 'The camera starts with this every time.')),
      toggle('quickView', L('Schneller Wechsel zu „Meine Bilder“', 'Quick change to "My pictures"'), null, L('Zurück-Taste etwa eine Sekunde halten.', 'Hold the back button for about a second.'), L('Dann erscheint das neueste Bild. Dort führt Halten wieder zum Fotografieren. Kurzes Drücken führt wie gewohnt ins Hauptmenü.', 'The latest picture appears. Hold it there to return to taking photos. A short press leads to the main menu as usual.')),
      framesRows()];
  }
  function galleryArea() {
    return [toggle('simplePictures', L('Einfache Ansicht', 'Simple view'), 'gallery', L('Nur Zähler und Akku. Videos haben einen großen, runden Abspielknopf.', 'Only counter and battery. Videos have a large, round play button.'), L('Dateiname, Bildgröße und die Symbole oben fallen weg. Datum und Uhrzeit bleiben, denn sie sind Teil des Fotos. Abschalten kann man sie in den Einstellungen unter „Datum im Bild“.', 'File name, image size and the symbols at the top disappear. Date and time stay because they are part of the photo. They can be switched off in the settings under "Date stamp".'))];
  }
  function videoArea() {
    return [toggle('simpleVideo', L('Einfacher Videomodus', 'Simple video mode'), 'video', L('Nur Licht, Aufnahmepunkt, Zeit und Akku.', 'Only light, recording dot, time and battery.')),
      S.simpleVideo ? toggle('videoExpert', L('Expertenmodus', 'Expert mode'), 'video', L('Zusätzlich Zeitlupe, Zeitraffer und Effekte.', 'Adds slow motion, time lapse and effects.'), L('Eine Leiste unten zeigt, was gerade aktiv ist: die Schnecke für Zeitlupe, der Hase für Zeitraffer und der Name des Effekts.', 'A bar at the bottom shows what is active: the snail for slow motion, the hare for time lapse and the name of the effect.')) : h('p', { className: 'note' }, L('Den Expertenmodus mit Zeitlupe und Effekten gibt es nur zusammen mit dem einfachen Videomodus.', 'The expert mode with slow motion and effects needs the simple video mode.'))];
  }
  function musicArea() {
    return [toggle('simpleMusic', L('Kindgerechte Musik-Ansicht', 'Music display for children'), 'music', L('Titel, große Knöpfe und eine Liederliste.', 'Title, large buttons and a list of songs.'), L('Dazu Lautstärke, Zeit und Akku. In der Liederliste zeigen kleine Balken das laufende Lied.', 'Plus volume, time and battery. In the list of songs, small bars mark the current one.')),
      h('div', { className: 'set', 'data-title': L('Lieder auf die Kamera bringen', 'Putting songs on the camera') }, h('h3', {}, L('Lieder auf die Kamera bringen', 'Putting songs on the camera')), h('p', {}, L('Kopiere MP3-Dateien in den Ordner MP3 auf der SD-Karte. Der Dateiname ist der Titel. Umlaute kann die Kamera dort nicht anzeigen, schreibe besser ae, oe und ue.', 'Copy MP3 files into the folder MP3 on the SD card. The file name is the title. The camera can only show plain letters there, no accents.')))];
  }
  function mazeArea() {
    return [h('div', { className: 'set', 'data-title': L('Schwierigkeit', 'Difficulty') }, h('h3', {}, L('Schwierigkeit', 'Difficulty')), h('p', {}, L('Es gibt drei Stufen. Die Sterne unten auf dem Display zeigen, welche gerade gewählt ist. Einzustellen ist hier nichts.', 'There are three levels. The stars at the bottom of the display show the current one. There is nothing to set here.')))];
  }
  function torchArea() {
    return [h('div', { className: 'set', 'data-title': L('Licht', 'Light') }, h('h3', {}, L('Licht', 'Light')), h('p', {}, L('Es ist nicht sehr hell, hilft aber in dunklen Räumen. Nach fünf Minuten geht es von selbst aus, ebenso beim Verlassen. Der Bildschirm ist so lange auf die niedrigste Helligkeit gedimmt. Einzustellen ist hier nichts.', 'It is not very bright, but it helps in dark rooms. It goes off by itself after five minutes, and also when you leave. The display is dimmed to its lowest brightness meanwhile. There is nothing to set here.')))];
  }
  function printArea() {
    return [
      row(name('printMode'), valueSelect('printMode'), L('Damit startet die Kamera. „Aus“ heißt: Es wird nicht automatisch gedruckt.', 'The camera starts with this. "Off" means: no automatic printing.')),
      row(name('density'), valueSelect('density'), L('Mehr Stärke macht den Ausdruck dunkler.', 'A higher density makes the print darker.')),
      row(L('Vor dem Drucken fragen', 'Ask before printing'), onoff(S.askPrint, (v) => { S.askPrint = v; S.settings = S.settings.filter((k) => k !== 'askPrint'); if (v) { const i = S.settings.indexOf('printMode'); S.settings.splice(i < 0 ? S.settings.length - 1 : i + 1, 0, 'askPrint'); } preview = 'settings'; page = 0; }), L('Nach dem Foto erscheint „Drucken?“ mit Ja und Nein.', 'After taking a photo the camera asks "Print?" with Yes and No.'), L('Steht der Druckmodus auf „Aus“, kommt keine Frage. Auf der Kamera schaltet der Punkt „Vor Druck fragen“ in den Einstellungen sie ein und aus.', 'There is no question while the print mode is off. On the camera, the settings entry "Ask before print" turns it on and off.')),
      toggle('printHold', L('Automatisches Drucken nur durch Halten', 'Automatic printing only by holding'), null, L('So schaltet es niemand aus Versehen ein.', 'So nobody turns it on by accident.'), L('Im Fotomodus die Druckertaste etwa eine Sekunde halten, um das automatische Drucken ein- oder auszuschalten. Kurzes Drücken hat dort dann keine Funktion.', 'In photo mode, hold the printer button for about a second to turn automatic printing on or off. A short press then does nothing there.')),
      toggle('plainPrintMessages', L('Einfache Meldungen', 'Plain messages'), null, L('Beim Drucken steht nur „Druckt, bitte warten“ da.', 'While printing, the camera only shows "Printing, please wait".'), L('Die Überschrift „Prompt“ fällt weg. Beim Einschalten des automatischen Druckens erscheint keine Meldung mehr, nur das Druckersymbol.', 'The title "Promt" disappears. Turning on automatic printing no longer shows a message, only the printer symbol.'))];
  }
  function textsArea() {
    const ids = Array.from({ length: P.stringCount }, (_, i) => i).filter((i) => ![...P.video.effects, P.songs.hint].includes(i) && !base.text(textLang, i).includes('\ufffd') && base.text(textLang, i).trim());
    return [
      row(L('Sprache der Kamera', 'Camera language'), h('select', { onchange: (e) => { setLanguage(+e.target.value); changed(); } }, P.languages.map((n, i) => h('option', { value: i, selected: i === S.defaults.language }, n))), L('Für Menü, Einstellungen und die Wörter in den Bildern.', 'For the menu, the settings and the words in the images.'), L('Eigene Wörter bleiben unverändert. Steht „Sprache“ im Kameramenü, ändert sie dort nur die Texte, nicht die Wörter in den Bildern.', 'Your own words stay unchanged. If "Language" is in the camera menu, it changes only the texts there, not the words in the images.')),
      toggle('fixUmlauts', L('Umlautpunkte reparieren', 'Fix umlaut dots'), null, L('Im Original fehlen die Punkte auf ä, ö und ü teilweise.', 'In the original, some dots on ä, ö and ü are missing.')),
      h('div', { className: 'set', 'data-title': L('Einzelne Texte ändern', 'Change single texts') }, h('h3', {}, L('Einzelne Texte ändern', 'Change single texts')), h('p', {}, L('Links steht das Original, rechts dein Text. Er darf höchstens so lang sein wie das Original.', 'The original is on the left, your text on the right. It can be at most as long as the original.')),
        h('select', { 'aria-label': L('Sprache der Texte', 'Text language'), onchange: (e) => { textLang = +e.target.value; render(); } }, P.languages.map((n, i) => i !== 1 && h('option', { value: i, selected: i === textLang }, n))),
        h('div', { className: 'texts' }, ids.map((i) => { const o = base.text(textLang, i); return input(o, S.texts[textLang]?.[i] ?? o, (v) => { const t = (S.texts[textLang] = { ...S.texts[textLang] }); if (v === o || !v) delete t[i]; else t[i] = v; }, base.stringEntry(textLang, i).count); })))];
  }
  function finishArea() {
    const agreed = document.getElementById('agree')?.checked || false;
    return [
      h('div', { className: 'warn' }, h('strong', {}, L('Auf eigenes Risiko', 'At your own risk')), h('ul', {},
        h('li', {}, L(`Nur für Kameras, die unter Einstellungen → Version genau ${P.id} anzeigen. Bei einer Firmware aus dem Builder steht das in der zweiten Zeile.`, `Only for cameras that show exactly ${P.id} under Settings → Version. With a firmware made here, this is the second line.`)),
        h('li', {}, L('Ein abgebrochenes Update kann die Kamera unbrauchbar machen. Akku vorher voll laden.', 'An interrupted update can brick the camera. Charge the battery first.')),
        h('li', {}, L('Fotos sichern und die Ausgangsdatei aufheben.', 'Back up your photos and keep the source file.')))),
      h('label', { className: 'check' }, h('input', { type: 'checkbox', id: 'agree', checked: agreed, onchange: (e) => { document.getElementById('download').disabled = !e.target.checked || !!document.getElementById('err').textContent; } }), L('Ich habe die Version geprüft und kenne das Risiko.', 'I checked the version and understand the risk.')),
      h('button', { id: 'download', className: 'primary', type: 'button', disabled: !agreed, onclick: () => save(build(), P.fileName) }, L(`${P.fileName} herunterladen`, `Download ${P.fileName}`)),
      h('h3', {}, L('So kommt sie auf die Kamera', 'How to install it')), h('ol', {},
        h('li', {}, L(`${P.fileName} direkt auf die SD-Karte kopieren (FAT32), nicht in einen Ordner. Der Name muss genau so bleiben.`, `Copy ${P.fileName} to the top level of the SD card (FAT32), not into a folder. Keep exactly this name.`)),
        h('li', {}, L('Kamera ausschalten, USB-Kabel abziehen und die Karte einstecken.', 'Switch the camera off, unplug the USB cable and insert the card.')),
        h('li', {}, L('Kamera einschalten und nichts drücken, bis das Update fertig ist.', 'Switch the camera on and do not press anything until the update has finished.')),
        h('li', {}, L('Danach die Datei von der Karte löschen.', 'Then delete the file from the card.'))),
      h('p', { className: 'note' }, L('Zum Weiterarbeiten öffnest du die heruntergeladene Datei einfach wieder hier. Alle Einstellungen sind darin gespeichert.', 'To continue later, simply open the downloaded file here again. It contains all the settings.'))];
  }
  /** what the buttons do in an app, as far as the current options define it */
  function keyHelp() {
    const back = (held) => [L('Zurück', 'Back'), S.quickView ? L(`kurz: Hauptmenü, halten: ${held}`, `short: main menu, hold: ${held}`) : L('Hauptmenü', 'main menu')], up = '▲', down = '▼', side = '◀ ▶';
    return {
      photo: [...(S.simplePhotoMode ? [[up, L('Blitz an und aus', 'flash on and off')], [side, 'Zoom'], ...(S.photoExpert ? [[down, L('nächster Bilderrahmen', 'next picture frame')], [`${up} ${down}`, L('halten: Fotoeffekte', 'hold: photo effects')]] : [])] : []), back(name('gallery')), S.printHold && [L('Drucker', 'Printer'), L('halten: automatisch drucken an und aus', 'hold: automatic printing on and off')]],
      gallery: [[L('Auslöser', 'Shutter'), L('zur Kamera', 'to the camera')], back(L('zurück zur Kamera', 'back to the camera'))],
      torch: [['OK', L('Licht an und aus', 'light on and off')], [L('Auslöser', 'Shutter'), L('zur Kamera', 'to the camera')], [L('Zurück', 'Back'), L('Hauptmenü', 'main menu')]],
      video: S.simpleVideo && [[up, L('Licht an und aus', 'light on and off')], ...(S.videoExpert ? [[down, L('Zeitlupe, Zeitraffer, normal', 'slow motion, time lapse, normal')], [side, L('Effekt wählen', 'select an effect')]] : [])],
      music: S.simpleMusic && [['OK', L('Pause und weiter', 'pause and play')], [side, L('anderes Lied', 'other song')], [`${up} ${down}`, L('lauter und leiser', 'louder and quieter')], [L('Menü', 'Menu'), L('Liederliste', 'list of songs')]],
      settings: [[`${up} ${down}`, L('Eintrag wählen', 'select an entry')], [side, L('eine Seite zurück oder weiter', 'previous or next page')]],
      maze: [['OK', L('drucken, auch mit der Druckertaste', 'print, also with the printer button')], [side, L('anderes Labyrinth', 'other maze')], [up, L('schwerer', 'harder')], [down, L('leichter', 'easier')]],
    }[area];
  }
  /** all settings by name, for the search field */
  let found = null;
  const searchIndex = () => Object.entries(AREAS).flatMap(([k, a]) => {
    const box = h('div', {}, a.body()), at = L(...a.title), pick = (q, f) => [...box.querySelectorAll(q)].map((e) => ({ area: k, at, text: f(e), rank: q === '[data-title]' ? 0 : 1 }));
    return [{ area: k, at: '', text: at, rank: 0 }, ...pick('[data-title]', (e) => e.dataset.title), ...pick('.settings label span', (e) => e.textContent), ...pick('.sound > span', (e) => e.textContent), ...pick('.texts .field span', (e) => e.textContent)];
  });
  function showResults(q, box) {
    q = q.trim().toLowerCase(); found ??= searchIndex(); const hits = q.length < 2 ? [] : found.filter((r) => r.text.toLowerCase().includes(q)).sort((a, b) => a.rank - b.rank).slice(0, 8);
    box.replaceChildren(...hits.map((r) => h('button', { type: 'button', onclick: () => { go(r.area); const e = [...app.querySelectorAll('.panel [data-title], .panel .settings li, .panel .sound, .panel .texts .field')].find((x) => (x.dataset.title || x.querySelector('span')?.textContent) === r.text); if (e) { e.scrollIntoView({ block: 'center' }); e.classList.add('found'); } } }, r.text, r.at && h('small', {}, r.at))), ...(q.length > 1 && !hits.length ? [h('p', { className: 'hint' }, L('Nichts gefunden', 'Nothing found'))] : []));
  }
  async function addFrames(files) {
    for (const file of files) {
      const err = document.getElementById('err');
      if (S.frames.length >= P.frames.max) { err.textContent = L(`Höchstens ${P.frames.max} Rahmen sind möglich.`, `At most ${P.frames.max} frames are possible.`); return; }
      let b; try { b = await createImageBitmap(file); } catch { err.textContent = `${L('Dieses Bild lässt sich nicht verwenden', 'This image cannot be used')}: ${file.name}`; continue; }
      const f = P.frames, q = Math.max(f.width / b.width, f.height / b.height), name = file.name.replace(/\.[^.]+$/, '');
      const made = frameJpeg((x) => { x.imageSmoothingQuality = 'high'; x.drawImage(b, (f.width - b.width * q) / 2, (f.height - b.height * q) / 2, b.width * q, b.height * q); });
      if (!made) { alert(L(`„${name}“ hat zu viele kleine Einzelheiten für die Kamera. Bitte nimm einen Rahmen mit weniger und größeren Formen.`, `"${name}" has too many small details for the camera. Please use a frame with fewer and larger shapes.`)); continue; }
      S.frames.push({ name, jpeg: made });
    }
    preview = 'photo'; page = S.frames.length; changed();
  }
  /** null if the camera could not store the outline */
  function frameJpeg(draw) {
    const f = P.frames, d = paint(f.width, f.height, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, f.width, f.height); draw(x); }).getImageData(0, 0, f.width, f.height).data;
    K.cleanFrame(d); return K.frameRuns(d, f.width, f.height, f.black) > f.maxRuns * .75 ? null : K.encodeJpegToFit(d, f.width, f.height, 16000).jpeg;
  }
  function framesRows() {
    const f = h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: () => addFrames([...f.files]) }), add = () => { for (const [de, en, draw] of K.frames) if (S.frames.length < P.frames.max && !S.frames.some((q) => q.name === de || q.name === en)) S.frames.push({ name: L(de, en), jpeg: frameJpeg(draw) }); };
    return [row(L('Bilderrahmen und Fotoeffekte', 'Picture frames and photo effects'), onoff(S.photoExpert && S.simplePhotoMode, (v) => { S.photoExpert = v; if (v && !S.frames.length) add(); preview = 'photo'; page = v ? 1 : 0; }, { disabled: !S.simplePhotoMode }),
      S.simplePhotoMode ? L('Rahmen direkt beim Fotografieren auswählen.', 'Select frames while taking photos.') : L('Nur mit dem einfachen Fotomodus möglich.', 'Only possible with the simple photo mode.'), L('Die Taste nach unten zeigt den nächsten Rahmen, nach dem letzten wieder keinen. Der Rahmen ist auch im gespeicherten Foto und auf dem Ausdruck. Hoch oder runter halten wechselt die Fotoeffekte.', 'The down button shows the next frame, after the last one none. The frame is also in the saved photo and on the print. Holding up or down changes the photo effects.')),
      S.simplePhotoMode && S.photoExpert && h('div', { className: 'set', 'data-title': L('Eigene Rahmen', 'Your own frames') }, h('h3', {}, L('Eigene Rahmen', 'Your own frames')), h('p', {}, L('Querformat 4:3, Motive am Rand, die Mitte ganz schwarz. Schwarz und Durchsichtiges zeigt später das Foto.', 'Landscape 4:3, shapes at the edges, the middle completely black. Black and transparent parts later show the photo.')),
        h('div', { className: 'row' }, f, h('button', { type: 'button', onclick: () => f.click() }, L('Eigene Rahmen hinzufügen', 'Add your own frames')), K.frames.some(([de, en]) => !S.frames.some((q) => q.name === de || q.name === en)) && h('button', { type: 'button', onclick: () => { add(); changed(); } }, L('Mitgelieferte Rahmen hinzufügen', 'Add the included frames'))),
        h('div', { className: 'images' }, S.frames.map((q, i) => h('figure', {}, h('img', { src: jpegUrl(q.jpeg), alt: '' }), h('figcaption', {}, q.name), h('button', { type: 'button', onclick: () => { S.frames.splice(i, 1); page = 0; changed(); } }, L('Entfernen', 'Remove'))))))];
  }
  function coloringArea() {
    const c = S.coloring, f = h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: () => { preview = 'coloring'; ownPages(f.files, (p) => c.own.push(p)); } });
    return [row(L('Eigene Ausmalbilder', 'Your own coloring pages'), onoff(!!c, (v) => { S.coloring = v ? { keep: originalPages(), own: [], shuffle: true } : null; preview = 'coloring'; page = 0; }, { disabled: !!custom?.coloring }), L('Bilder auswählen und auch von der SD-Karte verwenden.', 'Choose the pictures and also use the ones on the SD card.')),
      c && [
        row(L('Zufällige Reihenfolge', 'Random order'), onoff(c.shuffle, (v) => { c.shuffle = v; }), L('Jedes Mal eine neue.', 'New every time.')),
        h('div', { className: 'set', 'data-title': L('Bilder hinzufügen', 'Add pictures') }, h('h3', {}, L('Bilder hinzufügen', 'Add pictures')), h('p', {}, L(`Fest in der Kamera sind gerade ${c.keep.length + c.own.length} Bilder. Dazu kommen alle JPG-Dateien aus dem Ordner ${P.coloringCode.folder} auf der SD-Karte.`, `${c.keep.length + c.own.length} pictures are built into the camera at the moment. All JPG files in the folder ${P.coloringCode.folder} on the SD card are added.`)),
        h('div', { className: 'row' }, f, h('button', { type: 'button', onclick: () => f.click() }, L('In die Kamera aufnehmen', 'Add to the camera')),
          h('button', { type: 'button', onclick: () => cardPackage() }, L('SD-Karten-Paket erstellen', 'Create SD card package')),
          c.keep.length + c.own.length > 0 && h('button', { type: 'button', onclick: () => { c.keep = []; c.own = []; page = 0; preview = 'coloring'; changed(); } }, L('Alle aus der Kamera entfernen', 'Remove all from the camera'))),
        h('details', { open: opened.has('format'), ontoggle: (e) => opened[e.target.open ? 'add' : 'delete']('format') }, h('summary', {}, L('Welche Bilder eignen sich?', 'Which pictures work well?')), h('p', {}, L('Am besten Querformat 16:9 mit kräftigen schwarzen Linien auf Weiß, zum Beispiel 1920 × 1080. Der Builder bringt sie auf die richtige Größe. PNG-Dateien kann die Kamera nicht lesen, das SD-Karten-Paket wandelt sie um.', 'Best in landscape 16:9 with bold black lines on white, for example 1920 × 1080. The builder resizes them. The camera cannot read PNG files, the SD card package converts them.')))),
        !(c.keep.length + c.own.length) && h('p', { className: 'note' }, L('In der Kamera ist kein Ausmalbild gespeichert. Sie zeigt nur die Bilder von der SD-Karte. Sind dort keine, erscheint der Hinweis aus der Vorschau.', 'No coloring page is stored in the camera. It shows only the pages on the SD card. If there are none, the hint in the preview appears.')),
        gallery(c),
        h('div', { className: 'images' },
          c.own.map((p, i) => !K.gallery.some((g) => g.title === p.name) && h('figure', {}, h('img', { src: jpegUrl(p.jpeg), alt: '' }), h('figcaption', {}, p.name), h('button', { type: 'button', onclick: () => { c.own.splice(i, 1); page = 0; changed(); } }, L('Entfernen', 'Remove')))),
          originalPages().map((id, i) => h('figure', {}, h('img', { src: jpegUrl(base.resourceBytes(id)), alt: '', loading: 'lazy' }), h('label', { className: 'check' }, h('input', { type: 'checkbox', checked: c.keep.includes(id), onchange: (e) => { c.keep = e.target.checked ? [...c.keep, id].sort((p, q) => p - q) : c.keep.filter((k) => k !== id); page = 0; changed(); } }), `Original ${i + 1}`))))]];
  }
  const fromGallery = (g) => ({ name: g.title, jpeg: g.jpeg });
  /** The included pictures are PNGs with 16 grays; the camera JPEGs are made once. */
  async function prepareGallery() {
    for (const g of K.gallery) {
      if (g.jpeg) continue;
      const b = await createImageBitmap(new Blob([K.fromBase64(g.png)], { type: 'image/png' }));
      g.jpeg = K.encodeJpeg(paint(640, 360, (x) => x.drawImage(b, 0, 0)).getImageData(0, 0, 640, 360).data, 640, 360, 40);
    }
  }
  function gallery(c) {
    if (!K.gallery.length) return null;
    const groups = [...new Set(K.gallery.map((g) => g.group))], has = (g) => c.own.some((p) => p.name === g.title), all = (list, on) => { for (const g of list) if (on && !has(g)) c.own.push(fromGallery(g)); else if (!on) c.own = c.own.filter((p) => p.name !== g.title); page = 0; preview = 'coloring'; changed(); };
    return h('div', { className: 'gallery set', 'data-title': L('Mitgelieferte Bilder', 'Included pictures') }, h('h3', {}, L('Mitgelieferte Bilder', 'Included pictures')),
      h('p', { className: 'hint' }, L(`Lade sie als fertigen Ordner ${P.coloringCode.folder} für die SD-Karte herunter, oder wähle unten Bilder aus, die fest in die Kamera sollen.`, `Download them as a ready folder ${P.coloringCode.folder} for the SD card, or select pictures below to build them into the camera.`)),
      h('button', { type: 'button', onclick: () => save(galleryZip(), L('Ausmalbilder-SD-Karte.zip', 'coloring-pages-sd-card.zip')) }, L(`Alle ${K.gallery.length} für die SD-Karte`, `All ${K.gallery.length} for the SD card`)), groups.map((n) => {
      const list = K.gallery.filter((g) => g.group === n), full = list.every(has);
      return h('details', { open: groups.length === 1 || openGroups.has(n), ontoggle: (e) => { openGroups[e.target.open ? 'add' : 'delete'](n); } }, h('summary', {}, `${(ui === 'de' ? n : list[0].en[0]) || L('Alle', 'All')} (${list.filter(has).length}/${list.length})`),
        h('button', { type: 'button', onclick: () => all(list, !full) }, full ? L('Alle abwählen', 'Remove all') : L('Alle auswählen', 'Add all')),
        h('div', { className: 'images' }, list.map((g) => h('figure', {}, h('img', { src: `data:image/png;base64,${g.png}`, alt: '', loading: 'lazy' }), h('label', { className: 'check' }, h('input', { type: 'checkbox', checked: has(g), onchange: (e) => all([g], e.target.checked) }), ui === 'de' ? g.title : g.en[1])))));
    }));
  }
  const plain = (s) => s.replace(/[äöüÄÖÜß]/g, (c) => ({ ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' })[c]).normalize('NFD').replace(/[^A-Za-z0-9-]+/g, '');
  const galleryZip = () => K.zip(K.gallery.map((g) => [`${P.coloringCode.folder}/${plain(`${g.group}-${g.title}`)}.JPG`, g.jpeg]));
  const openGroups = new Set();
  let player;
  async function playSound(k) {
    const id = P.sounds[k], x = samplesOf(k) || soundSamples(id), rate = base.soundFormat(id).rate;
    player?.pause(); player = new Audio(URL.createObjectURL(new Blob([K.wav(x, rate)], { type: 'audio/wav' }))); await player.play().catch(() => {});
  }
  async function ownSound(k, file) {
    if (!file) return;
    try {
      const id = P.sounds[k], rate = base.soundFormat(id).rate, max = ((P.soundSizes[id] - 44) >> 1) / rate, Ctx = window.AudioContext || window.webkitAudioContext, live = new Ctx();
      const a = await live.decodeAudioData(await file.arrayBuffer()); live.close();
      const n = Math.round(Math.min(max, a.duration) * rate), off = new OfflineAudioContext(1, n, rate), s = off.createBufferSource(), gain = off.createGain(), end = n / rate;
      s.buffer = a; gain.gain.setValueAtTime(1, Math.max(0, end - 0.02)); gain.gain.linearRampToValueAtTime(0, end); s.connect(gain).connect(off.destination); s.start();
      S.ownSounds[k] = Array.from((await off.startRendering()).getChannelData(0)); S.sounds[k] = 'own'; changed();
    } catch { document.getElementById('err').textContent = `${L('Dieser Ton lässt sich nicht verwenden', 'This sound cannot be used')}: ${file.name}`; }
  }
  function soundRows() {
    const label = (k) => name(k === 'music' ? 'menuMusic' : k);
    const kept = custom ? L('Wie in der Datei', 'As in the file') : 'Original';
    return [
      Object.entries(P.sounds).map(([k, id]) => {
        const f = h('input', { type: 'file', accept: 'audio/*', onchange: () => ownSound(k, f.files[0]) }), max = ((P.soundSizes[id] - 44) / 2 / base.soundFormat(id).rate).toFixed(1).replace('.', ui === 'de' ? ',' : '.');
        const list = [k === 'music' && ['none', L('Aus', 'Off')], ['soft', k === 'music' ? L('Spieluhr', 'Music box') : L('Sanft', 'Soft')], ['original', kept], ['own', L(`Eigene Datei (max. ${max} s)`, `Own file (max. ${max} s)`)]].filter(Boolean);
        const sel = h('select', { 'aria-label': label(k), onchange: (e) => { const v = e.target.value; if (v === 'own' && !S.ownSounds[k]) { e.target.value = S.sounds[k]; f.click(); return; } S.sounds[k] = v; changed(); } }, list.map(([v, t]) => h('option', { value: v, selected: v === S.sounds[k] }, t)));
        return h('div', { className: 'sound' }, h('span', {}, label(k)), sel, f, h('button', { type: 'button', 'aria-label': `${label(k)} ${L('anhören', 'play')}`, disabled: S.sounds[k] === 'none', onclick: () => playSound(k) }, '▶'), S.sounds[k] === 'own' && h('button', { type: 'button', 'aria-label': `${label(k)} ${L('andere Datei', 'other file')}`, onclick: () => f.click() }, '…'));
      })];
  }
  function cardPackage() {
    const list = [], d = h('input', { type: 'file', accept: 'image/*', multiple: true }), count = h('p', { className: 'hint', role: 'status' });
    const go = h('button', { className: 'primary', type: 'button', onclick: () => { save(K.zip(list.slice(0, P.coloringCode.maxFiles).map((p, i) => [`${P.coloringCode.folder}/${String(i + 1).padStart(3, '0')}.JPG`, p.jpeg])), L('Ausmalbilder-SD-Karte.zip', 'coloring-pages-sd-card.zip')); dlg.close(); } }, L('ZIP herunterladen', 'Download ZIP'));
    const show = () => { go.disabled = !list.length; count.textContent = L(`${list.length} von höchstens ${P.coloringCode.maxFiles} Bildern`, `${list.length} of at most ${P.coloringCode.maxFiles} images`); };
    d.addEventListener('change', async () => { await ownPages(d.files, (p) => list.push(p), false); show(); }); show();
    const dlg = h('dialog', { className: 'card' }, h('h2', {}, L('SD-Karten-Paket', 'SD card package')), h('p', {}, L(`Wähle deine Bilder aus. Der Builder wandelt sie ins richtige Format um. Den Ordner ${P.coloringCode.folder} aus der ZIP danach direkt auf die SD-Karte kopieren.`, `Choose your images. The builder converts them. Then copy the folder ${P.coloringCode.folder} from the ZIP to the root of the SD card.`)), count, d,
      h('div', { className: 'row' }, h('button', { type: 'button', onclick: () => d.click() }, L('Bilder auswählen', 'Choose images')), go, h('button', { type: 'button', onclick: () => dlg.close() }, L('Abbrechen', 'Cancel'))));
    dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal();
  }
  const MINUTES = { 0x1e: 1, 0x1f: 2, 0x20: 3, 0x21: 5 };
  function optionText(k, v) {
    if (k === 'language') return P.languages[v];
    if (k === 'volume' || k === 'brightness') return String(v - 0x97);
    if (MINUTES[v]) return L(`${MINUTES[v]} Min.`, `${MINUTES[v]} min.`);
    const lang = ui === 'de' ? 3 : 0;
    return { 8: L('Aus', 'Off'), 9: L('An', 'On'), 0x37: L('1X (Original)', '1X (native)') }[v] ?? S.texts[lang]?.[v] ?? base.text(lang, v);
  }

  // Start page: the world of the start picture. Name, colour and design can be tried right away and are taken over when a firmware is opened.
  const home = { design: 'calm', color: 'classic', name: '', page: K.gallery.findIndex((g) => g.title === 'Elefant') };
  const shots = new Image();
  // Where the original firmware was shared; linked with the consent of the author of the post
  const POST = 'https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/comment/19szile6pvssj/', THREAD = 'https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/my_overview_of_greenkinder_compact_camera/';
  const out = (href, text) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
  const geek = () => out('https://www.reddit.com/user/level27geek/', 'u/level27geek');
  const thanks = () => h('p', { className: 'wide sibling thanks' }, L('Danke an ', 'Thanks to '), geek(), L(' für das Auslesen und Teilen der Original-Firmware. Ohne diese Arbeit gäbe es dieses Projekt nicht.', ' for reading out and sharing the original firmware. Without that work, this project would not exist.'));
  const source = () => h('p', { className: 'source' }, L('Noch keine Datei? ', 'No file yet? '), geek(), L(' hat sie auf Reddit geteilt: ', ' shared it on Reddit: '), out(POST, L('Beitrag mit dem Download', 'post with the download')), L('. Fragen und Ideen passen gut in die ', '. Questions and ideas are welcome in the '), out(THREAD, L('Diskussion dort', 'discussion there')), L('. Prüfe vorher, ob deine Kamera passt.', '. Check first whether your camera fits.'));
  function start(message) {
    const picture = `docs/images/apps-${ui}.png`; if (shots.getAttribute('src') !== picture) shots.src = picture;
    const T = K.theme, f = h('input', { type: 'file', tabIndex: -1, 'aria-label': L('Firmware-Datei', 'Firmware file'), onchange: () => load(f.files[0]) }), choose = (className) => h('button', { className, type: 'button', onclick: () => f.click() }, L('Firmware öffnen', 'Open the firmware'));
    const screen = (label) => { const c = h('canvas', { width: 320, height: 240, role: 'img', 'aria-label': label }); return [c, h('figure', {}, h('div', { className: 'screen' }, c), h('figcaption', {}, label))]; };
    const hello = () => (home.name ? L(`Hallo ${home.name}!`, `Hello ${home.name}!`) : L('Hallo!', 'Hello!')), bubble = h('p', { className: 'bubble', 'aria-hidden': 'true' });
    const live = [[L('Begrüßung mit Namen', 'Greeting with a name'), (x) => T.boot(x, hello())],
      [L('Hauptmenü mit wenigen Apps', 'Main menu with a few apps'), (x) => T.menu(x, ['photo', 'gallery', 'coloring', 'settings'], Object.fromEntries(Object.keys(NAMES).map((k) => [k, name(k)])), 0)]].map(([label, paint]) => [...screen(label), paint]);
    // the other screens come from the picture of the readme (tools/pictures.mjs, 3 x 3 screens): column, row
    const fixed = [[L('Ausmalbilder zum Drucken', 'Coloring pages to print'), 2, 1], [L('Labyrinthe, jedes Mal neu', 'Mazes, a new one every time'), 0, 2], [L('Fotos mit Bilderrahmen', 'Photos with picture frames'), 0, 0], [L('Musik und Hörspiele', 'Music and audio stories'), 0, 1]].map(([label, a, b]) => { const [c, fig] = screen(label), paint = () => c.getContext('2d').drawImage(shots, a * 352 + 8, b * 298 + 8, 320, 240, 0, 0, 320, 240); if (shots.complete) paint(); else shots.addEventListener('load', paint, { once: true }); return fig; });
    const mascot = h('canvas', { className: 'mascot', role: 'img', 'aria-label': L('Eine lächelnde Kamera druckt ein Ausmalbild', 'A smiling camera prints a coloring page') }), paper = h('div', { className: 'paper' });
    const print = () => { const g = K.gallery[home.page]; paper.replaceChildren(h('img', { src: `data:image/png;base64,${g.png}`, alt: L(g.title, g.en[1]) })); };
    const show = () => {
      box.querySelectorAll('.pick button').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.design === home.design)); b.firstChild.src = thumb(b.dataset.design, home.color); });
      T.use(home); bubble.textContent = hello(); live.forEach(([c, , paint]) => paint(c.getContext('2d')));
      T.use({ color: home.color }); mascot.width = 840; mascot.height = 640; const x = mascot.getContext('2d'); x.scale(6, 6); x.translate(70, 55); T.mascot(x);
      box.querySelectorAll('.swatches button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === home.color)));
    };
    const box = h('div', { className: 'home', ondragover: (e) => { e.preventDefault(); box.classList.add('over'); }, ondragleave: (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); }, ondrop: (e) => { e.preventDefault(); box.classList.remove('over'); load(e.dataTransfer.files[0]); } }, f,
      h('section', { className: 'hero' }, h('div', { className: 'land', 'aria-hidden': 'true' }), h('div', { className: 'wide' },
        h('div', { className: 'say' }, h('h2', {}, L('Eine Kamera, die dein Kind allein bedienen kann.', 'A camera your child can use alone.')),
          h('p', {}, L('Mach aus der kleinen Druckkamera eine, die zu deinem Kind passt: große Bilder, wenige Tasten, eigene Farben.', 'Turn the little print camera into one that fits your child: large pictures, few buttons, its own colours.')),
          h('div', { className: 'try' },
            h('label', {}, h('span', {}, L('Wie heißt dein Kind?', 'What is your child’s name?')), h('input', { type: 'text', maxLength: 16, value: home.name, placeholder: 'Mia', autocomplete: 'off', oninput: (e) => { home.name = e.target.value.trim(); show(); } })),
            h('div', { role: 'group', 'aria-label': L('Farbe der Kamera', 'Colour of the camera') }, h('span', {}, L('Welche Farbe hat die Kamera?', 'Which colour is the camera?')), h('div', { className: 'swatches' }, Object.entries(T.cameraColors).map(([k, c]) => h('button', { type: 'button', 'data-color': k, title: L(...COLOR_NAMES[k]), 'aria-label': L(...COLOR_NAMES[k]), style: k === 'classic' ? 'background:conic-gradient(#cc8570 25%,#6694ad 0 50%,#998fad 0 75%,#80a178 0)' : `background:${c}`, onclick: () => { home.color = k; show(); } }))))),
          choose('primary')),
        h('div', { className: 'printer' }, paper, mascot, bubble, h('button', { type: 'button', className: 'again', onclick: () => { home.page = (home.page + 7) % K.gallery.length; print(); } }, L('Noch ein Bild drucken', 'Print another picture'))))),
      h('section', { className: 'wide screens' }, h('h2', {}, L('Such dir ein Design aus', 'Pick a design')), h('p', {}, L('Fünf Welten, jede in der Farbe deiner Kamera. Später kannst du jederzeit wechseln.', 'Five worlds, each in the colour of your camera. You can change your mind at any time.')), h('div', { className: 'pick', role: 'group', 'aria-label': 'Design' }, Object.entries(DESIGN_NAMES).map(([k, n]) => h('button', { type: 'button', 'data-design': k, onclick: () => { home.design = k; show(); } }, h('img', { alt: '', width: 320, height: 240 }), h('span', {}, L(...n)))))),
      h('section', { className: 'wide screens' }, h('h2', {}, L('Das sieht dein Kind', 'What your child sees')), h('p', {}, L('Du bestimmst, was die Kamera kann. Alles andere verschwindet aus dem Menü.', 'You decide what the camera can do. Everything else disappears from the menu.')), h('div', { className: 'grid' }, live.map((l) => l[1]), fixed)),
      h('section', { className: 'wide begin' },
        h('div', {}, h('h2', {}, L('So geht es los', 'Getting started')), h('p', {}, L(`Du brauchst die Datei ${K.profiles[0].fileName} zu deiner Kamera. Sie bleibt auf deinem Gerät, nichts wird hochgeladen.`, `You need the file ${K.profiles[0].fileName} for your camera. It stays on your device, nothing is uploaded.`)), source(), h('p', {}, L('Hier erstellte Dateien kannst du ebenso öffnen und weiterbearbeiten.', 'Files made here can be opened and edited again as well.')), message && h('p', { className: 'error', role: 'alert' }, message), choose('primary')),
        h('div', {}, h('h2', {}, L('Passt meine Kamera?', 'Does my camera fit?')), h('p', {}, L('Schau auf der Kamera unter Einstellungen → Version nach. Dort muss genau das stehen:', 'Look on the camera under Settings → Version. It has to show exactly this:')), K.profiles.map((p) => h('p', { className: 'code' }, p.id)), h('p', {}, L('Nutzung auf eigenes Risiko: Ein abgebrochenes Update kann die Kamera unbrauchbar machen.', 'Use at your own risk: an interrupted update can brick the camera.')))),
      h('p', { className: 'wide sibling' }, L('Für Größere gibt es ', 'For older kids and adults there is '), h('a', { href: 'https://martinh87.github.io/kidcam-pro/' }, 'KidCam Pro'), L(' mit allen Foto-, Video- und Musikfunktionen und drei eigenen Designs.', ' with all photo, video and music functions and three designs of its own.')), thanks());
    document.body.classList.add('start'); app.replaceChildren(box); print(); show();
    if (message) box.querySelector('.error').scrollIntoView({ block: 'center' });
  }
  async function load(file) {
    if (!file) return;
    try {
      const b = new Uint8Array(await file.arrayBuffer()); let c = null;
      try { P = await K.identify(b); orig = b; } catch (e) { c = await K.open(b); P = c.profile; orig = c.base; }
      await prepareGallery();
      custom = c; base = new K.Firmware(orig, P); S = c ? restore(c) : Object.assign(calm(), { design: home.design, color: home.color, childName: home.name }); textLang = S.defaults.language === 1 ? 0 : S.defaults.language; page = 0; sel = 0; area = 'look'; preview = 'menu'; template = state(); render(); window.scrollTo(0, 0);
    } catch (e) {
      start(e.code === 'MODIFIED' ? L('Diese Datei wurde verändert, aber nicht mit diesem Builder (ab Version 1.5). Bitte nimm die Ausgangsdatei.', 'This file was modified, but not with this builder (version 1.5 or later). Please use the source file.')
        : e.code === 'UNKNOWN' ? L('Diese Firmware ist nicht bekannt. Zum Schutz deiner Kamera wird sie nicht bearbeitet.', 'This firmware is not known. To protect your camera, it is not edited.') : e.message);
    }
  }

  function render() {
    document.documentElement.lang = ui; for (const b of document.querySelectorAll('#lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === ui));
    if (!orig) return start(); document.body.classList.remove('start');
    K.theme.use(S);
    const scroll = app.querySelector('.texts')?.scrollTop || 0, focusable = () => [...app.querySelectorAll('button, input, select, summary')], at = focusable().indexOf(document.activeElement), tag = document.activeElement?.tagName;
    found = null;
    const tab = (id, label) => h('button', { type: 'button', 'aria-pressed': String(preview === id), onclick: () => { preview = id; page = 0; render(); } }, label);
    const step = (d) => { if (preview === 'menu') sel = (sel + d + S.menu.length) % S.menu.length; else if (preview === 'coloring') { const n = S.coloring ? Math.max(1, S.coloring.keep.length + S.coloring.own.length) : P.coloring.count; page = (page + d + n) % n; } else if (steps()) page = (page % steps() + d + steps()) % steps(); else { const n = Math.ceil(S.settings.length / P.settings.perPage); page = (page + d + n) % n; } redraw(); };
    const a = AREAS[area], keys = (keyHelp() || []).filter(Boolean), results = h('div', { className: 'results' });
    const VIEWS = { boot: L('Einschalten', 'Power on'), menu: L('Menü', 'Menu'), photo: name('photo'), video: name('video'), music: name('music'), gallery: name('gallery'), coloring: name('coloring'), maze: name('maze'), torch: name('torch'), settings: name('settings'), shutdown: L('Ausschalten', 'Power off'), charge: L('Laden', 'Charging'), lowBattery: L('Akku leer', 'Low battery'), usb: 'USB' };
    const views = [...new Set([...a.views.filter(ready), preview])];
    const order = [...GROUPS.flatMap(([, list]) => list), 'finish'];
    // the apps in the menu picture are buttons that open their area
    const tiles = preview === 'menu' ? K.theme.menuTiles(S.menu.length) : [];
    app.replaceChildren(h('div', { className: 'layout' },
      h('nav', { 'aria-label': L('Bereiche', 'Areas') },
        h('div', { className: 'search' }, h('input', { type: 'text', placeholder: L('Einstellung suchen', 'Search settings'), 'aria-label': L('Einstellung suchen', 'Search settings'), oninput: (e) => showResults(e.target.value, results) }), results),
        h('select', { className: 'jump', 'aria-label': L('Bereich', 'Area'), onchange: (e) => go(e.target.value) }, order.map((k) => h('option', { value: k, selected: k === area }, L(...AREAS[k].title)))),
        h('div', { className: 'areas' }, GROUPS.map(([title, list]) => [h('small', {}, L(...title)), list.map((k) => h('button', { type: 'button', 'data-area': k, 'aria-current': k === area ? 'page' : 'false', onclick: () => go(k) }, h('img', { src: appIcon(k), alt: '', width: 28, height: 28 }), h('span', {}, L(...AREAS[k].title), AREAS[k].app && !inMenu(k) && h('small', {}, L('nicht im Menü', 'not in the menu')))))]),
          h('button', { type: 'button', className: 'primary', 'data-area': 'finish', 'aria-current': area === 'finish' ? 'page' : 'false', onclick: () => go('finish') }, L('Fertigstellen', 'Finish')))),
      h('section', { className: 'card panel' }, h('h2', { tabIndex: -1 }, L(...a.title)), h('p', { className: 'lead' }, L(...a.lead)),
        a.app && !inMenu(area) && h('p', { className: 'note' }, L(`„${name(area)}“ steht gerade nicht im Hauptmenü der Kamera. `, `"${name(area)}" is not in the main menu of the camera at the moment. `), link('menu', L('Hauptmenü ändern', 'Change the main menu'))),
        a.body(),
        area !== 'finish' && h('div', { className: 'next' }, h('button', { type: 'button', onclick: () => go(order[order.indexOf(area) + 1]) }, `${L('Weiter', 'Next')}: ${L(...AREAS[order[order.indexOf(area) + 1]].title)}`))),
      h('aside', {}, h('div', { className: 'card preview' }, h('div', { className: 'screen' }, canvas, tiles.map(([x, y, w, hh], i) => h('button', { type: 'button', className: 'tile', title: name(S.menu[i]), 'aria-label': `${name(S.menu[i])} ${L('einrichten', 'set up')}`, style: `left:${x / 3.2}%;top:${y / 2.4}%;width:${w / 3.2}%;height:${hh / 2.4}%`, onclick: () => { sel = i; go(S.menu[i]); } }))),
        preview === 'menu' && h('p', { className: 'hint' }, L('Klicke im Bild auf eine App, um sie einzurichten.', 'Click an app in the picture to set it up.')), h('p', { id: 'err', className: 'error', role: 'alert' }),
        h('div', { className: 'row' }, views.length > 1 && views.map((v) => tab(v, VIEWS[v])),
          (['menu', 'settings', 'coloring', 'gallery', 'music', 'maze', 'torch'].includes(preview) || steps() > 0) && h('span', { className: 'steps' }, h('button', { type: 'button', 'aria-label': L('Zurück', 'Previous'), onclick: () => step(-1) }, '←'), h('button', { type: 'button', 'aria-label': L('Weiter', 'Next'), onclick: () => step(1) }, '→')))),
        keys.length > 0 && h('div', { className: 'card keys' }, h('h3', {}, L('Tasten auf der Kamera', 'Buttons on the camera')), h('dl', {}, keys.map(([k, text]) => [h('dt', {}, k), h('dd', {}, text)]))),
        h('p', { className: 'hint file' }, `${P.id} ${custom ? L('mit deinen Änderungen geöffnet.', 'opened with your changes.') : L('geöffnet.', 'opened.')} `, h('button', { type: 'button', className: 'link', onclick: () => { orig = null; custom = null; render(); } }, L('Andere Datei öffnen', 'Open another file'))))));
    const again = at >= 0 && focusable()[at]; if (again && again.tagName === tag) again.focus({ preventScroll: true });
    const t = app.querySelector('.texts'); if (t) t.scrollTop = scroll;
    redraw();
  }
  document.getElementById('version').textContent = `Version ${K.version}`; document.title = `KidCam Firmware Builder ${K.version}`;
  document.getElementById('lang').addEventListener('click', (e) => { const l = e.target.dataset.lang; if (l && l !== ui) { ui = l; render(); } });
  K._state = () => ({ S, build });
  render();
})(globalThis.KidCam);
