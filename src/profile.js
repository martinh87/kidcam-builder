// Everything that is specific to one firmware release lives here.
// All offsets are file offsets. Code/data are linked at file offset + 0x6000000.
(function (K) {
  'use strict';
  K.profiles = [{
    id: 'SBY-H10-260626_B-V2',
    fileName: 'H10.bin',
    size: 3026944,
    sha256: 'fad8ce636defe7fec9eb9d06b123bdd84905fe1ae8623de9b5383bfcf8620dc7',
    versionString: { offset: 0x11193a, text: 'SBY-H10-260626_B-V2' },
    // Settings > Version: a window with one text field. The copy in unreachable game code gets a second line above the original version.
    // window: pointer to the field list; fields: 40 bytes each { handler, u16 id, flags, u16 x, y, w, h, 3 words, text (pointer or string id), 2 words }
    versionWindow: { window: 0x912f4, fields: 0x112a5c, count: 4, text: 2, copy: 0x55f80, maxLength: 19, runDelta: 0x6000000 - 0x4002e00 },
    timestamp: 0x14,

    resources: { base: 0x15a200, count: 81, free: 0x276400, end: 0x2dec00 }, // free..end: unused (zero) part of the resource area
    res: { usb: 8, webcam: 9, settingsBg: 12, boot: 15, shutdown: 16, menuIdle: 26, chargeBar: 71, charge: 72, lowBattery: 73, glyphs: 77, strings: 78, icons: 79, palette: 80, noFrame: 27 },
    chargeBar: { x: 92, y: 92, width: 128, height: 56 },
    coloring: { first: 56, count: 15, width: 640, height: 360 },
    gameImages: [10, 11, 13, 14, 18, 19, 54, 55, 74, 75], // screens of games that no menu can open
    screen: { width: 320, height: 240 },

    languages: ['English', '简体中文', 'Français', 'Deutsch', 'Italiano', 'Español'],
    stringCount: 201,
    // glyph indices of the characters contained in the built-in font
    charset: (() => {
      const m = { ' ': 0, '!': 1, "'": 2, ',': 3, '-': 4, '.': 5, '/': 6, '?': 17, 'Á': 71, 'É': 72, 'ß': 73,
        'à': 74, 'á': 75, 'ä': 76, 'ç': 77, 'è': 78, 'é': 79, 'ê': 80, 'ì': 81, 'í': 82, 'ñ': 83, 'ó': 84, 'ö': 85, 'ú': 86, 'ü': 87 };
      [...'0123456789'].forEach((c, i) => { m[c] = 7 + i; });
      [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c, i) => { m[c] = 18 + i; });
      [...'abcdefghijklmnopqrstuvwxyz'].forEach((c, i) => { m[c] = 44 + i; });
      return m;
    })(),
    umlautGlyphs: [76, 85, 87], // drawn with a solid bar instead of two dots

    // Main menu with rows of different length: step = code that finds the next entry, down = handler, up = table entry of that button, list = old handler of "up"
    menuRows: { step: 0x57c88, down: 0x57c50, up: 0x91f60, list: 0x57cd0 },
    // Main menu: 6 x { u32 image resource, u32 task }
    mainMenu: {
      table: 0x115598,
      tasks: [
        { key: 'photo', task: 4, res: 23 }, { key: 'video', task: 3, res: 20 }, { key: 'music', task: 9, res: 24 },
        { key: 'gallery', task: 5, res: 22 }, { key: 'coloring', task: 6, res: 25 }, { key: 'settings', task: 10, res: 21 },
        { key: 'torch', task: 7, added: true },
      ],
      code: { rightLimit: 0x57b94, leftWrap: 0x57c14, upDown: [0x57c8c, 0x57d0c], findCount: 0x57aac, label: [0x57744, 0x57748, 0x5774c], labelHide: 0x577e0 },
    },

    // Settings list: count + 17 x { u32 config, u32 icon, u32 string, u32 optionCount, u32 options }
    settings: {
      count: 0x90b2c, pointer: 0x90b30, table: 0x90b34, entrySize: 20, total: 17, dataDelta: 0x4002e00 - 0x6000000, perPage: 5,
      keys: ['quality', 'resolution', 'printMode', 'density', 'timer', 'burst', 'loop', 'dateStamp', 'volume', 'brightness',
        'clock', 'autoOff', 'language', 'screenSaver', 'format', 'reset', 'version'],
      required: ['version'],
    },

    // Settings by key number. The file contains a stored set (127 values + sum) that is active after every update,
    // and a table { u32 key, u32 value } for the factory reset. value = string id | 0x81000000
    config: { stored: 0x2df000, words: 128, factory: 0x118868, factoryCount: 33 },
    defaults: {
      language: { key: 0x07, options: [0, 1, 2, 3, 4, 5] },
      volume: { key: 0x18, options: [0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9d, 0x9e, 0x9f] },
      brightness: { key: 0x19, options: [0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9d, 0x9e, 0x9f] },
      flash: { key: 0x10, options: [0x08, 0x09] },
      timer: { key: 0x1a, options: [0x08, 0x23, 0x24, 0x25] },
      dateStamp: { key: 0x0b, options: [0x08, 0x09] },
      density: { key: 0x1f, options: [0x0f, 0x10, 0x11] },
      printMode: { key: 0x20, options: [0x08, 0xb4, 0xb3, 0x38] },
      quality: { key: 0x15, options: [0x37, 0x6c, 0x6a, 0x69, 0x68, 0x67] },
      resolution: { key: 0x0a, options: [0x62, 0x63] },
      burst: { key: 0x1e, options: [0x08, 0xae, 0xaf, 0xb0] },
      loop: { key: 0x11, options: [0x08, 0x20, 0x21, 0x22] },
      autoOff: { key: 0x08, options: [0x08, 0x1e, 0x20, 0x21] },
      screenSaver: { key: 0x09, options: [0x08, 0x1e, 0x1f, 0x20] },
      askPrint: { key: 0x16, options: [0x08, 0x09], added: true }, // only with the "Print?" question, unused in the original
    },

    // Simple photo mode: left/right zoom directly, down does nothing (it used to cycle zoom, EV, white balance, ratio).
    photo: {
      code: 0x4d464, first: [0x18e00204, 0xa8e7a8b0], // expected first words of the original handlers
      // tests/photo-zoom.s
      patch: [
        0x9d600000, 0x44004800, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000,
        0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000,
        0x00000000, 0x9d80ffff, 0x00000002, 0x9d800001, 0xbc240001, 0x13ffffeb, 0x84c50000, 0xbc460001,
        0x13ffffe8, 0x18c00209, 0xa8c69c60, 0x8cc6001c, 0xbc260000, 0x13ffffe3, 0x9c21fff0, 0xd4014800,
        0xd4017004, 0xd4016008, 0xa9c30000, 0x0400fc30, 0xbc2b0000, 0x10000008, 0x0400afc4, 0xbc2b0000,
        0x13fffffe, 0x84610008, 0x07ffd8aa, 0xa86e0000, 0x040052df, 0x85210000, 0x85c10004, 0x9c210010,
        0x9d600000, 0x44004800,
      ],
      descriptor: 0x11739c, entry: 40, entries: 26,
      keep: [20, 3, 7, 8, 9, 10, 19, 21, 22, 23, 24], // removed: badges, SD card, counters, clock, focus corners
      moveX: { 21: 4, 19: 36, 3: 72, 20: 108 }, // side by side from the left: flash, printer, then the two others
      shift: { 21: 40, 19: 72, 3: 108, 20: 144 }, // the same behind the symbol of the app
      width: { 19: 32 }, // the symbol is centred in its field, originally 50 wide
    },
    // "My pictures": removed are mode, SD card, its size, file name, image size and the printer. The date is part of the photo.
    pictures: { descriptor: 0x116810, entry: 40, entries: 18, keep: [4, 6, 7, 5, 8, 11, 10, 12, 14, 15, 16],
      // Play button of a video: must be the last element, the hidden print box (14, 244 pixels wide) is painted over everything before it
      play: { id: 8, icon: 0x40 } },
    // Symbol of the app at the top left. The original has one in most windows (element 0), coloring gets one instead of an unused text.
    // It fills the corner and ends above the photos and coloring pages, which begin at line 30.
    apps: {
      place: { x: 0, y: 0, w: 34, h: 30 },
      windows: { photo: 0x11739c, video: 0x117bac, music: 0x116094, gallery: 0x116810 }, entry: 40, coloring: { descriptor: 0x115af4, unused: 3 },
      maze: { descriptor: 0x53a00, first: 0x1a800208, entries: 9 }, // copy of the coloring layout, in unreachable game code
      icons: { photo: 0x38, video: 0x39, gallery: 0x3a, music: 0x3c, coloring: 0x3d, maze: 0x3e },
      colors: { photo: 'appPhoto', video: 'appVideo', gallery: 'appGallery', music: 'pink', coloring: 'appColoring', maze: 'appMaze' },
    },
    icons: { count: 88, flashOff: 0x19, flashOn: 0x1a, printer: [0x49, 0x4a], battery: [3, 4, 5, 6, 7, 8], transparent: 254,
      sizes: { 0x38: [34, 30], 0x39: [34, 30], 0x3a: [34, 30], 0x3c: [34, 30], 0x3d: [34, 30], 0x3e: [34, 30] } }, // 60x60 in a game that no menu can open, used for smaller symbols

    // Coloring pages: own list, SD card folder and shuffle (tests/coloring.s), placed in an unreachable game window
    coloringCode: {
      base: 0x556b0, config: 0x559a0, oldConfig: [0x55978], first: 0xd7e14ffc, maxPages: 140, folder: 'COLORS', oldFolders: ['AUSMAL'], // the code needs exactly 6 letters; AUSMAL was used up to 1.29
      maxFiles: 199,
      patch: [
        0x9c21ffec, 0xd4014800, 0xd4017004, 0xd4019008, 0x18600205, 0xa8632ba0, 0x85c30000, 0x18600209,
        0xa8639604, 0x8c830011, 0x9e400000, 0xbc440001, 0x0c000004, 0x9c600000, 0x0400004f, 0xaa4b0000,
        0x18600205, 0xa8632ba0, 0x8483001c, 0xbc040000, 0x10000006, 0x9dc00000, 0xbc320000, 0x10000002,
        0x9dc00001, 0xd4037000, 0xe1ce9000, 0x18600209, 0xa8639604, 0xd4037044, 0x07ff6a8c, 0x18600205,
        0xa8632ba0, 0x9ca00001, 0x9cc00000, 0x84830004, 0xbc040000, 0x1000000d, 0xe0eb730a, 0xe0e77306,
        0xe0cb3802, 0xb90b0043, 0xa4e80007, 0x9d080001, 0xe0e71800, 0x8ca70020, 0xe0ee2b0a, 0xe0e72b06,
        0xe4077000, 0x13fffff9, 0xd4032808, 0xd403300c, 0x85210000, 0x85c10004, 0x86410008, 0x9c210014,
        0x44004800, 0x9c21fff4, 0xd4014800, 0x18600209, 0xa8639604, 0x84a30048, 0x84c30044, 0x18800205,
        0xa8842ba0, 0x84e40008, 0xe0a53b06, 0x84e4000c, 0xe0a53800, 0xe0e5330a, 0xe0e73306, 0xe0a53802,
        0x84e40000, 0xe4853800, 0x10000008, 0xe0653802, 0x9c630001, 0x04000010, 0x9cc00000, 0xbd6b0000,
        0x10000008, 0x9ca00000, 0x18800205, 0xa8842ba0, 0xb8a50002, 0xe0842800, 0x85640028, 0x9cc00001,
        0x85210000, 0x9c21000c, 0xd4015818, 0xd401301c, 0x44004800, 0x9c21fe78, 0xd4014800, 0xd4011004,
        0xd4017008, 0xd401900c, 0xa9c30000, 0x9e400000, 0x18a00205, 0xa8a52ba0, 0x9cc50018, 0x9ca50010,
        0x9c610010, 0x9c810068, 0x07ff0f41, 0xbc2b0000, 0x1000002b, 0x8c610082, 0xbc030000, 0x10000028,
        0xbc03002e, 0x10000022, 0x8c610074, 0xa4630016, 0xbc230000, 0x1000001e, 0x9c810082, 0x9ca00000,
        0x8c640000, 0xbc030000, 0x10000006, 0xbc23002e, 0x10000002, 0xa8a40000, 0x9c840001, 0x03fffff9,
        0xbc050000, 0x10000012, 0x8c650001, 0xa8630020, 0xbc23006a, 0x1000000e, 0x8c650002, 0xa8630020,
        0xbc230070, 0x1000000a, 0x8c650003, 0xa8630020, 0xbc030067, 0x10000003, 0xbc230065, 0x10000004,
        0x9e520001, 0xe4127000, 0x1000000c, 0x9c610010, 0x9c810068, 0x07ff0eed, 0x03ffffd5, 0x9c610010,
        0x07ff0eb2, 0xbc0e0000, 0x9d60ffff, 0x0c00001b, 0xa9720000, 0x00000019, 0x9c610010, 0x07ff0eab,
        0x9c410075, 0x8c620000, 0xbc230000, 0x10000002, 0x9c410082, 0x9c42fff9, 0x18a00205, 0xa8a52ba0,
        0x9ca50010, 0x9cc00000, 0xe0e53000, 0x8d070000, 0xe0e23000, 0xd8074000, 0x9cc60001, 0xbc260006,
        0x13fffffa, 0x9d00002f, 0xd8024006, 0xa8620000, 0x9c800001, 0x07ff1a16, 0x85210000, 0x84410004,
        0x85c10008, 0x8641000c, 0x9c210188, 0x44004800, 0x00000000, 0x00000000, 0x00000001, 0x00000000,
        0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000,
      ],
      hooks: [ // [offset, original word, new word]
        [0x59000, 0x9c600003, 0x07fff1e5],
        [0x59004, 0x84420048, 0x9c600003],
        [0x59024, 0x84420000, 0x84410018],
        [0x5906c, 0xd401a01c, 0x15000000],
        [0x591b0, 0x18600209, 0x07fff140],
        [0x591b4, 0xa8639604, 0x18600209],
        [0x591b8, 0xd4031044, 0xa8639604],
      ],
    },
    // Printer button in photo mode: the camera already reports 0x20 instead of 0x1b when it is held, but nothing listens to it
    printHold: { window: 0x926a0, short: 0x1b, long: 0x20, handler: 0x63158, end: 0x23 },
    // Messages around printing. popup: call that shows the name of the print mode when automatic printing is switched on.
    // titles: "show the title" of "Printing, please wait" in photo mode, pictures and coloring; windows: [layout, id of the title, id of the text]
    printMessages: { popup: 0x63258, popupCall: 0x4c5c0, titles: [0x627d4, 0x5f650, 0x598c8], windows: [[0x11739c, 23, 24], [0x116810, 15, 16], [0x115af4, 15, 16]], entry: 40, y: 68, centered: 54 },
    // The start picture stays longer: after its sound the program waits with its own waiting function. The room comes from a message for developers.
    // The pictures for power off (r2 = 0) and an empty battery (r2 = 2) stay as they are.
    startWait: {
      base: 0x42a1c, max: 10, time: 10, // word of the patch with the time in ms
      before: [0x040025e4, 0x18600611, 0xd4015800, 0xa863191c, 0x07ff07a7, 0x9d600000, 0xe4145800, 0x10000006, 0x040025dc, 0xa86e0000, 0xa8920000, 0xa4ab00ff, 0x07ffdd8e],
      patch: [0x9d600000, 0xe4145800, 0x10000006, 0x040025e1, 0xa86e0000, 0xa8920000, 0xa4ab00ff, 0x07ffdd93, 0xbc220001, 0x10000004, 0x9c600000, 0x07ffb5cc, 0x15000000],
      // Closing the charging screen shows the start picture too, even if the camera then switches off (cable removed, next task 1). Not in that case
      close: 0x4af98,
      closeBefore: [0x9c600001, 0x9c800000, 0xd7e14ffc, 0xa8a30000, 0xd7e10ff8, 0xa8c40000, 0x9c21fff8, 0x07ffde7b, 0x18600611, 0xa8633571, 0x07fee642, 0x9c210008, 0x9d600000, 0x8521fffc, 0x8421fff8, 0x44004800],
      closePatch: [0xd7e14ffc, 0xd7e10ff8, 0x9c21fff8, 0x1860020a, 0x846384f0, 0xbc030001, 0x10000006, 0x9c600001, 0x9c800000, 0xa8a30000, 0xa8c40000, 0x07ffde77, 0x9c210008, 0x9d600000, 0x8521fffc, 0x44004800],
    },
    // Settings list: left/right turn the page. Start in the photo mode (tests/pages-start.s), in unreachable game code
    pagesStart: {
      base: 0x54000, first: 0x18400209, left: 0x54000, right: 0x54008, start: 0x54088, table: 0x5409c, end: 0x23,
      window: 0x91020, rows: 8, keys: { left: 0x16, right: 0x17 }, // the original list does not use these two keys
      startTask: [0x44b5c, 0x9c600002], // "r3 = 2 (main menu)", after the start picture
      patch: [
        0x9cc00000, 0x00000002, 0x9cc00001, 0x9c21fff8, 0xd4014800, 0xd4013004, 0xbc240001, 0x10000017,
        0x84850000, 0xbc240000, 0x10000014, 0x07ff9ac0, 0xa86b0000, 0x84c10004, 0xbc060000, 0x10000003,
        0x07ffa5c6, 0x0000000d, 0x94e300fc, 0x8503015c, 0xe4a83800, 0x10000009, 0x84830160, 0xe4843800,
        0xe0843802, 0x0c000002, 0x9c88ffff, 0xe0843b0a, 0xe0843b06, 0x07ffa3ff, 0x85210000, 0x9c210008,
        0x9d600000, 0x44004800, 0x8c6e0009, 0xa46300ef, 0xd80e1809, 0x9c600004, 0x44004800,
      ],
    },
    // Shutter button in "My pictures": to the photo mode (tests/shutter.s), in unreachable game code. The table of the keys gets one more row, so it moves.
    photoKey: {
      base: 0x53000, first: 0x94f40040, table: 0x53060, window: 0x924cc, key: 0x1c, end: 0x23, rows: 16,
      patch: [
        0x9c21fff8, 0xd4014800, 0xbc240001, 0x1000000f, 0x84a50000, 0xbc250000, 0x1000000c, 0xd4010004,
        0x9ca10004, 0x04002ec1, 0x18600209, 0xa86384a8, 0x84630048, 0xbc230002, 0x10000004, 0x9c600004,
        0x9c800000, 0x07ffdce7, 0x85210000, 0x9c210008, 0x9d600000, 0x44004800,
      ],
    },
    // Torch: a task of its own with a free number (tests/torch.s), in unreachable game code. hook: registers the last task at power-on
    torch: {
      base: 0x52200, first: 0x86c1ffe8, hook: 0x4a384, register: 0x4a200, task: 0x523d4, off: 54, on: 55,
      patch: [
        0x18a00209, 0xa8a584a8, 0x18c00204, 0xa8c6f5d4, 0xd405301c, 0x03ffdffb, 0x9c21fffc, 0xd4014800,
        0x9c600001, 0x9c800008, 0x07ffe9b9, 0x07ffc919, 0x9c600000, 0x04005785, 0x18600204, 0xa863f5e8,
        0x9c800000, 0x9ca00000, 0x04005243, 0x9c600000, 0x04000016, 0x07ffe62d, 0x85210000, 0x9c210004,
        0x44004800, 0x9c21fffc, 0xd4014800, 0x18800204, 0xa884f630, 0xd4040000, 0x9c600003, 0x9c800080,
        0x9ca00000, 0x07fecfb7, 0x9c600019, 0x04005333, 0xa86b0000, 0x9c800008, 0x07ffe99d, 0x85210000,
        0x9c210004, 0x44004800, 0x9c21fff8, 0xd4014800, 0xd4011804, 0x07ff77a9, 0x18800204, 0xa884f630,
        0x84a10004, 0xd4042800, 0xd4045804, 0x9c600003, 0x9c800080, 0x07fecfa3, 0x84a10004, 0x9c650036,
        0x9c800000, 0x07ff9e7c, 0x85210000, 0x9c210008, 0x44004800, 0x9c21fffc, 0xd4014800, 0x18800204,
        0xa884f630, 0x84640000, 0xbc030000, 0x1000000e, 0x9c600001, 0x07ffe5c2, 0x07ff7790, 0x18800204,
        0xa884f630, 0x84a40004, 0xe0ab2802, 0x18c00004, 0xa8c693e0, 0xe4853000, 0x10000003, 0x9c600000,
        0x07ffffda, 0x85210000, 0x9c210004, 0x9d600000, 0x44004800, 0x9cc00000, 0x00000004, 0x9cc00002,
        0x00000002, 0x9cc00004, 0x9c21fff8, 0xd4014800, 0xd4013004, 0xbc240001, 0x10000013, 0x84a50000,
        0xbc250000, 0x10000010, 0x07ffe5cd, 0x84610004, 0xbc030000, 0x10000006, 0x07ffe5dc, 0x84610004,
        0x9c800000, 0x07ffe00f, 0x00000007, 0x18800204, 0xa884f630, 0x84640000, 0x9ca00001, 0xe0651802,
        0x07ffffba, 0x85210000, 0x9c210008, 0x9d600000, 0x44004800, 0x06052428, 0x00000000, 0x0204f418,
        0x0204f464, 0x0204f4f4, 0x0204f5f8, 0x06118304, 0x00000000, 0x00000000, 0x00000009, 0x02063a88,
        0x0000000a, 0x02063a5c, 0x00000013, 0x0204f554, 0x0000001a, 0x0204f55c, 0x0000001c, 0x0204f564,
        0x00000023, 0x00000000, 0x63726f54, 0x00000068, 0x00000000, 0x00000000,
      ],
    },
    // Back button: short = main menu, held = switch between photo mode and "My pictures" (tests/quick-view.s), in unreachable game code
    quickView: {
      base: 0x54c40, first: 0xd7e14ffc, photo: 0x54c40, view: 0x54c48, key: 0x1a, end: 0x23,
      photoWindow: 0x926a0, viewWindow: 0x924cc, photoExit: 0x62f6c, viewExit: 0x5eb28,
      patch: [
        0x9cc00005, 0x00000002, 0x9cc00004, 0x9c21ffec, 0xd4014800, 0xd4017004, 0xd4011808, 0xd401300c,
        0x19c00205, 0xa9ce1f2c, 0xbc240001, 0x10000021, 0x84a50000, 0xd4012810, 0x07ff6d38, 0x84a10010,
        0xbc050000, 0x10000017, 0x84ce0000, 0xbc060000, 0x10000018, 0xe0cb3002, 0xbc860258, 0x1000000d,
        0xbc4605dc, 0x10000012, 0x04000017, 0x19c00209, 0xa9ce84a8, 0x846e0048, 0xbc230002, 0x1000000d,
        0x8461000c, 0x9c800000, 0x07ffd5c6, 0x00000009, 0xbc050001, 0x10000007, 0x0400000b, 0x00000005,
        0xa8cb0001, 0xd40e3000, 0x00000002, 0xd40e0000, 0x85210000, 0x85c10004, 0x9c210014, 0x9d600000,
        0x44004800, 0xd40e0000, 0x84610008, 0x84c1000c, 0xd4010010, 0x9ca10010, 0x9c800001, 0xbc060005,
        0x10000002, 0x00002781, 0x00003891, 0x00000000,
      ],
    },
    // "Print?" question after a photo and one more settings entry (tests/ask-print.s), in unreachable game code
    askPrint: {
      base: 0x55c00, first: 0xdc032006, items: 0x55dfc, string: 0x32, options: 0x208df78,
      patch: [
        0x9c21fff8, 0xd4014800, 0x18600209, 0xa8639604, 0x846301e8, 0xbc030000, 0x10000015, 0x9c600016,
        0x04004439, 0x18608100, 0xa8630009, 0xe42b1800, 0x1000000f, 0x18600209, 0xa8639c60, 0x8c83001f,
        0x8ca30023, 0xe0842804, 0xbc240000, 0x10000008, 0x18600205, 0xa8632f74, 0x9c800000, 0x9ca00000,
        0x040043bd, 0xbc2b0000, 0x10000002, 0x04002d9f, 0x85210000, 0x9c210008, 0x44004800, 0x9c21fff8,
        0xd4014800, 0xd4017004, 0xa9c30000, 0x07ffc51b, 0xa86e0000, 0x9c800002, 0x07ff93a5, 0xa86b0000,
        0x9c800000, 0x07ff9cf3, 0x85210000, 0x85c10004, 0x9c210008, 0x9d600000, 0x44004800, 0x9c21fff4,
        0xd4014800, 0xd4017004, 0xd4011808, 0xbc240001, 0x10000024, 0x84a50000, 0xbc250000, 0x10000021,
        0x9c800002, 0x07ff9392, 0xa86b0000, 0x07ff9ede, 0xa9cb0000, 0x0000000b, 0x9c21fff4, 0xd4014800,
        0xd4017004, 0xd4011808, 0xbc240001, 0x10000015, 0x84a50000, 0xbc250000, 0x10000012, 0x9dc00001,
        0x9c610008, 0x07ffaaa2, 0xbc2e0000, 0x10000003, 0x04002d6e, 0x0000000b, 0x19c00209, 0xa9ce9604,
        0x846e01e8, 0xbc030000, 0x10000004, 0x07ff630a, 0x9c600000, 0xd40e19e8, 0x9c6000ff, 0x07ffba19,
        0x85210000, 0x85c10004, 0x9c21000c, 0x9d600000, 0x44004800, 0x02052f84, 0x06112350, 0x00000000,
        0x00000000, 0x00000009, 0x02052e7c, 0x0000000a, 0x020442cc, 0x0000000b, 0x02044294, 0x00000013,
        0x02052ebc, 0x0000001c, 0x02052ebc, 0x00000014, 0x0204448c, 0x00000015, 0x02044448, 0x00000016,
        0x02052ef8, 0x0000001a, 0x02052ef8, 0x00000017, 0x02052eb4, 0x0000001b, 0x02052eb4, 0x0000001e,
        0x02052eb4, 0x00000021, 0x02052eb4, 0x00000022, 0x02052eb4, 0x00000023, 0x00000000,
      ],
      hooks: [
        [0x62ad0, 0x07fffa06, 0x07ffcc4c],
        [0x62f48, 0x07fff8e8, 0x07ffcb2e],
        [0x47200, 0xa863000a, 0xa863000c],
        [0x47230, 0xa863000b, 0xa863000e],
      ],
      // setting, question, yes, no; by language. null: first two characters of "print mode"
      texts: [
        { 0x32: 'Ask before print', 0x3c: 'Print?', 0x0c: 'Yes', 0x0e: 'No' }, null,
        { 0x32: 'Demander avant', 0x3c: 'Imprimer?', 0x0c: 'Oui', 0x0e: 'Non' },
        { 0x32: 'Vor Druck fragen', 0x3c: 'Drucken?', 0x0c: 'Ja', 0x0e: 'Nein' },
        { 0x32: 'Chiedere prima', 0x3c: 'Stampare?', 0x0c: 'Sì', 0x0e: 'No' },
        { 0x32: 'Preguntar antes', 0x3c: 'Imprimir?', 0x0c: 'Sí', 0x0e: 'No' },
      ],
      printMode: 0xb2,
    },
    // Video expert mode, next picture frame, song title (tests/modes.s), in unreachable game code
    modes: {
      base: 0x55000, first: 0x9d600000, open: 0x55000, down: 0x5502c, left: 0x55040, right: 0x55054, frame: 0x55160, title: 0x551e0, end: 0x23, none: 0x5b1ac,
      patch: [
        0x9c21fff0, 0xd4014800, 0xd4011804, 0x0400421b, 0x84610004, 0x9c800017, 0x07ff96c5, 0xa86b0000,
        0x9c8000ff, 0x07ffaa46, 0x0000000f, 0x9c21fff0, 0xd4014800, 0xd4011804, 0x04003f60, 0x0000000a,
        0x9c21fff0, 0xd4014800, 0xd4011804, 0x0400408a, 0x00000005, 0x9c21fff0, 0xd4014800, 0xd4011804,
        0x04004052, 0xd4017008, 0xd401900c, 0x85c10004, 0x18600209, 0xa8639c90, 0x84a30000, 0x18600209,
        0xa8639604, 0x84c3018c, 0x9cc60001, 0xe2453004, 0xb8a50002, 0xb8c60002, 0x18600205, 0xa8632480,
        0xe0c61800, 0x84a60000, 0x9c800016, 0x0400001b, 0x18600209, 0xa8639c90, 0x84a30000, 0xb8a50002,
        0x18600205, 0xa8632468, 0xe0a51800, 0x84a50000, 0x9c800017, 0x04000011, 0x18600209, 0xa8639c90,
        0x84a30000, 0xb8a50002, 0x18600205, 0xa8632474, 0xe0a51800, 0x84a50000, 0x9c800018, 0x04000007,
        0x85210000, 0x85c10008, 0x8641000c, 0x9c210010, 0x9d600000, 0x44004800, 0x9c21fff4, 0xd4014800,
        0xd4012804, 0xa86e0000, 0x07ff9681, 0xd4015808, 0xa86b0000, 0x9c800000, 0xbc120000, 0x10000002,
        0x9c800001, 0x07ffaa26, 0x84610008, 0x84810004, 0x07ffaa53, 0x85210000, 0x9c21000c, 0x44004800,
        0x9d600000, 0xbc240001, 0x1000001d, 0x84c50000, 0xbc260000, 0x1000001a, 0x18c00209, 0xa8c69c60,
        0x8cc6001c, 0xbc260000, 0x10000015, 0x9c21fffc, 0xd4014800, 0x0400dd07, 0xbc2b0000, 0x1000000d,
        0x07ffda47, 0x07ffda59, 0x9c600004, 0x07ffb82b, 0x18600209, 0xa8639604, 0x84630180, 0xbc03ffff,
        0x0c000004, 0x9c600000, 0x9c800000, 0x07ffb823, 0x85210000, 0x9c210004, 0x9d600000, 0x44004800,
        0x9c21fffc, 0xd4014800, 0x07ffaa2d, 0x18800209, 0xa8849b68, 0x9ca00000, 0x8cc40000, 0xbc060000,
        0x10000006, 0xbc26002e, 0x10000002, 0xa8a40000, 0x9c840001, 0x03fffff9, 0xbc050000, 0x10000009,
        0xe0c42802, 0xbc260004, 0x10000006, 0x8cc50001, 0xa8c60020, 0xbc26006d, 0x10000002, 0xd8050000,
        0xa86e0000, 0x9c800007, 0x07ff9639, 0xa86b0000, 0x18800209, 0xa8849b68, 0x07ffaa11, 0x85210000,
        0x9c210004, 0x44004800, 0x8000004d, 0x8000004b, 0x8000004c, 0x06115c8d, 0x81000095, 0x81000096,
        0x06115c8d, 0x81000043, 0x810000bf, 0x810000c2, 0x8100004f, 0x81000047, 0x81000081, 0x81000039,
        0x8100002c,
      ],
    },
    // Recording screen. simple: flash, red dot, time, battery; expert: also a bar with speed and effect
    video: {
      window: 0x92754, descriptor: 0x117bac, entry: 40, entries: 22, keep: [4, 5, 11, 21], place: { 21: { x: 4 } }, shift: { 21: 40 },
      expertPlace: { 21: { x: 4 }, 4: { x: 98 }, 5: { x: 132 }, 11: { x: 266, y: 0 } },
      // new elements: [copy of, id, changes]
      bar: [[4, 23, { x: 0, y: 206, w: 40, h: 34, icon: 0x4d, back: 243 }], [5, 24, { x: 40, y: 206, w: 130, h: 34, align: 1, back: 243, color: 252 }], [5, 22, { x: 170, y: 206, w: 150, h: 34, align: 4, back: 243, color: 252 }]],
      keys: { 0x15: 0x64db8, 0x16: 0x65274, 0x17: 0x651a8 }, open: [9, 0x65878],
      icons: { none: 0x4d, slow: 0x4b, fast: 0x4c }, // 30x30, from a game that no menu can open
      effects: [0x43, 0xbf, 0xc2, 0x4f, 0x47, 0x81, 0x39, 0x2c], // texts without any use, take the names of the effects
      names: [
        ['Green', 'Gray', 'Yellow', 'Negative', 'X-ray', 'Red', 'Sketch', 'Comic'], null,
        ['Vert', 'Gris', 'Jaune', 'Négatif', 'Rayons X', 'Rouge', 'Croquis', 'BD'],
        ['Grün', 'Grau', 'Gelb', 'Negativ', 'Röntgen', 'Rot', 'Skizze', 'Comic'],
        ['Verde', 'Grigio', 'Giallo', 'Negativo', 'Raggi X', 'Rosso', 'Schizzo', 'Fumetto'],
        ['Verde', 'Gris', 'Amarillo', 'Negativo', 'Rayos X', 'Rojo', 'Boceto', 'Cómic'],
      ],
    },
    // Music: big button in the middle (the pause sign is part of the background, the play icon covers it), title, counter
    music: {
      descriptor: 0x116094, entry: 40, entries: 20, keep: [3, 4, 5, 6, 8, 9, 10, 7, 18], image: 17, hook: [0x5b784, 0x07ff90c6],
      place: {
        3: { x: 6, y: 3, w: 28, h: 28 }, 4: { x: 38, y: 4, w: 40, h: 24, color: 205 }, 5: { x: 100, y: 4, w: 120, h: 24, color: 205 }, 6: { x: 284, y: 0 },
        7: { x: 8, y: 40, w: 304, h: 30, color: 205 }, 18: { x: 128, y: 90, w: 64, h: 64 }, 10: { x: 16, y: 188, w: 288, h: 8, back: 252, color: 214 },
        8: { x: 14, y: 204, w: 110, h: 28, color: 205 }, 9: { x: 196, y: 204, w: 110, h: 28, color: 205 },
      },
      shift: { 3: 40, 4: 72 },
      icons: { volume: 0x02, play: 0x0e },
    },
    // List of songs (tests/songs.s), belongs to the music display. The new layout is placed behind the shortened one of the music.
    songs: {
      base: 0x552dc, first: 0xa78700ff, rows: 0x552dc, text: 0x553bc, buffer: 0x54e10, bufferSize: 4 + 5 * 44, // old game code, writable memory
      descriptor: 0x116094 + 12 * 40, entry: 40, entries: 6, pointer: [0x921a0, 0x06115e20], old: 0x115e20, end: 0x116094 + 21 * 40, title: 0xc8, hint: 0x7f,
      // [layout and entry it is copied from, id, changes]
      elements: [
        ['old', 0, 0xffff, { back: 215 }],
        ['music', 1, 5, { x: 0, y: 0, w: 44, h: 38, icon: 0x0b, back: 214 }],
        ['old', 1, 1, { x: 44, y: 0, w: 234, h: 38, align: 1, back: 214, color: 252 }],
        ['music', 1, 6, { x: 278, y: 0, w: 42, h: 38, icon: 0x06, back: 214 }],
        ['old', 2, 0, { x: 0, y: 38, w: 320, h: 176 }],
        ['old', 1, 7, { x: 0, y: 214, w: 320, h: 26, align: 2, text: 0x8100007f, back: 215, color: 205 }],
      ],
      patch: [
        0x9c21ffcc, 0xd4014800, 0xd4017004, 0xd4019008, 0x18800205, 0xa8842010, 0xd4041800, 0x964300fc,
        0x9dc30034, 0x18807fff, 0xa884ffff, 0xd4012024, 0x9c8000ff, 0xd8012028, 0xd801202c, 0xd801202d,
        0x9c800001, 0xd8012029, 0xd801202a, 0x9c810024, 0xd4012018, 0xbc120000, 0x10000015, 0x846e0000,
        0x9c800001, 0xd8032038, 0xd8032040, 0x9c800014, 0xd401200c, 0x9c8000fc, 0xd801202b, 0x9c81000c,
        0x07ffa7d8, 0x9c800015, 0xd401200c, 0x9c8000cd, 0xd801202b, 0x846e0000, 0x9c81000c, 0x07ffa7d1,
        0x9dce0004, 0x9e52ffff, 0x03ffffeb, 0xa8620000, 0x9c800006, 0x07ff95e7, 0xa9cb0000, 0x07ffd8df,
        0xa88b0000, 0xa86e0000, 0x07ffa9be, 0x85210000, 0x85c10004, 0x86410008, 0x9c210034, 0x44004800,
        0x9c21fff4, 0xd4014800, 0xd4011804, 0xd4012808, 0x04001547, 0x84a10008, 0x84650000, 0x84810004,
        0xbc030000, 0x10000065, 0x18e00205, 0xa8e72010, 0x84c70000, 0x950600fc, 0x9ce70004, 0x9cc60034,
        0xa9640000, 0xe48b4000, 0x10000003, 0xe16b4002, 0x03fffffd, 0xb96b0002, 0xe0c65800, 0x84c60000,
        0xe0e75800, 0xb96b0001, 0xe0e75800, 0xb96b0002, 0xe0e75800, 0xd4053800, 0x9ca00020, 0x19000209,
        0xa9089604, 0x85080048, 0xe4082000, 0x10000028, 0x19007fff, 0xa908ffff, 0xd4064034, 0xd406403c,
        0xd8072800, 0xd8072801, 0xd8072802, 0x9c840001, 0x9d000002, 0x9d600030, 0xbc840064, 0x10000004,
        0x9c84ff9c, 0x9d6b0001, 0x03fffffc, 0xbc0b0030, 0x10000004, 0xd8075801, 0x9d600000, 0x00000003,
        0x9d080001, 0x9d600001, 0x9cc00030, 0xbc84000a, 0x10000004, 0x9c84fff6, 0x9cc60001, 0x03fffffc,
        0xbc0b0000, 0x10000003, 0xbc060030, 0x10000003, 0xd8073002, 0x00000002, 0x9d080001, 0x9c840030,
        0xd8072003, 0x9ce70004, 0x00000007, 0x19008000, 0xa908004e, 0xd4064034, 0x9d080002, 0xd406403c,
        0x9d000009, 0xd8072800, 0x9ce70001, 0x9d08ffff, 0xbc080000, 0x0ffffffc, 0x9ca0001e, 0xa8c30000,
        0x8c860000, 0xd8072000, 0xbc040000, 0x10000008, 0x9cc60001, 0x9ce70001, 0x9ca5ffff, 0xbc050000,
        0x0ffffff8, 0xd8070000, 0x0000000c, 0xe0a61802, 0xbc850005, 0x10000009, 0x8ca7fffc, 0xbc25002e,
        0x10000006, 0x8ca7fffd, 0xa8a50020, 0xbc25006d, 0x10000002, 0xdbe707fc, 0x85210000, 0x9c21000c,
        0x9d600000, 0x44004800,
      ],
      height: [0x5aa40, 0x9c800019, 0x9c800022], textHook: [0x5aa68, 0xa8a57ae8], rowsHook: [0x5aa90, 0x07ff8b8e],
      colors: [[0x5aaa0, 0x9c8000f3, 0x9c8000d6], [0x5aab8, 0x9c8000fd, 0x9c8000d7]], // selected line, other lines
      icons: { note: 0x0b, bars: 0x4e, barsLight: 0x50 }, current: 0x209964c,
      names: [['My songs', 'OK to listen'], null, ['Mes chansons', 'OK pour écouter'], ['Meine Lieder', 'Mit OK hören'], ['Le canzoni', 'OK per ascoltare'], ['Mis canciones', 'OK para escuchar']],
    },
    // Picture frames: black (brightness below 44 of 255) is transparent. The list starts with 5 colour filters, then 22 images
    frames: { list: 0x111a74, filters: 5, max: 22, count: [0x430e8, 0x9c600005], window: 0x926a0, down: 0x4d464, held: { 0x21: 0x623dc, 0x22: 0x62150 }, width: 320, height: 240, black: 44, maxRuns: 16 },
    // WAV, mono, 16 bit. music: repeated while the main menu is open
    sounds: { shutter: 0, start: 1, off: 2, click: 3, music: 4 },
    soundSizes: [13918, 26642, 12604, 8316, 84524], // room for each sound
    menuMusic: [[0x57e64, 0x07ff8888], [0x5850c, 0x07ff86de], [0x58390, 0x07ff873d]], // calls that start it
    // Custom files: areas that may differ after the undo block was applied
    custom: { magic: 'KIDCAM01', masked: [[0x14, 0x18], [0x15a200, 0x24814c], [0x276400, 0x2dec00]], sha256: '541102c5f80ff46986ee78b11ad9410fecee44ed113e91381f29926ed5f95ccc', fixed: [[0x24814c, 23016], [0x24db34, 30428], [0x255226, 134448], [0x275f56, 1024]] },
    chargeStep: { offset: 0x4a650, original: 4 }, // pixels the charging bar grows per step (even numbers)
    steadyMenu: { offset: 0x57ae4, target: 0x57b00 }, // "nothing selected" (image 26) alternates with the selected entry
    blink: { offset: 0x57694, original: 500 }, // ms, main menu

    // Light settings list: text and highlight get their own (previously unused) palette entries
    settingsLook: { highlightFont: 0x46bf8, highlightFill: 0x46bfc, text: 0x46c1c },
    // Unused palette entries that the theme may define
    extraColors: { ink: 205, accent: 206, cream: 207, sage: 208, coral: 209, gray: 210, inkSoft: 211, inkLight: 212, sun: 213, pink: 214, blush: 215, appPhoto: 216, appVideo: 217, appGallery: 218, appColoring: 219, appMaze: 220 },

    // UI colours (palette index)
    colors: { highlight: 240, dialog: 243, dialogBorder: 250 },
    textColors: { normal: 252, selected: 253 },
  }];
})(globalThis.KidCam = globalThis.KidCam || {});
