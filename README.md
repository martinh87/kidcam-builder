# KidCam Firmware Builder

**English** · [Deutsch](README.de.md)

Make a kids' thermal print camera calmer, simpler and more personal: own menu, own pictures, own sounds, own coloring pages.
You open your firmware file in the browser, change what you like and download a new file. Nothing is uploaded, nothing has to be installed.

![Four camera screens: power on, main menu, settings and power off](docs/images/screens-en.png)

> [!WARNING]
> Use at your own risk. A wrong or interrupted update can make the camera unusable.
> The builder only accepts the one firmware listed under [Supported camera](#supported-camera).

## What it can do

**Look**
- Calm, child-friendly artwork for all screens, with the child's name if you like
- Mascot and backgrounds in the colour of the camera: light blue, light green, pink, purple, dark gray or colourful
- Own pictures for power on and power off, a rounder font, a calmer charging screen

**Operation**
- Main menu with 2, 3, 4 or 6 entries, in your order and with your labels
- The selected entry has a blinking frame, or it is coloured and the others are gray
- Choose which settings appear in the camera menu; all others get a fixed value
- Simple photo mode: up = flash, left/right = zoom, clean display; a small yellow symbol appears while the flash is on
- Simple view in "My pictures": only the counter and the battery, videos have a large, round play button
- Symbol of the app at the top left in photo, video, music, "My pictures", coloring and the maze
- Simple video mode with light, time and battery; expert mode adds slow motion, time lapse and named effects
- Music display for children with title and large buttons, and a matching list of songs that marks the current one
- Expert mode for photos: included or your own picture frames
- Hold the back button to jump from the photo mode to the latest picture and back; a short press leads to the main menu
- Automatic printing is only switched by holding the printer button, not by a short press
- Plain messages when printing, without "Jarvis" and "Promt"
- Mazes to print: the camera makes them up itself, with three levels and eight picture pairs such as dog and bone
- "Print?" question after a photo when automatic printing is on

**Content**
- Own coloring pages, built into the camera or on the SD card, in random order. 36 pages are included
- Soft sounds or your own WAV/MP3 files; the menu music can be switched off
- Camera language, clearer messages in English, German, French, Italian and Spanish, every text can be edited

**Safety**
- The preview is drawn from the finished firmware file
- Files made with the builder can be opened again to continue
- Settings > Version shows your own text and, below it, the original version

![The mascot and the main menu in the six colours](docs/images/colours-en.png)

## Supported camera

| File | Version shown on the camera |
|---|---|
| `H10.bin` | `SBY-H10-260626_B-V2` |

Look under Settings > Version. A camera that already runs a firmware from the builder shows this version in the second line.

**No firmware is included**, you need your own `H10.bin`. The supported file was shared in the community r/ThermalPrintCameras. The rights to the firmware belong to its authors, so please do not commit or attach firmware files here.

This is a private hobby project. It is not connected with the manufacturer of the camera.

Files are recognised by their SHA-256 checksum. Everything unknown is refused, to protect your camera.

## How to use it

![The builder: areas on the left, the settings of one area in the middle, live preview on the right](docs/images/builder-en.png)

### 1. Make the file

1. Download this repository (Code > Download ZIP), unpack it and open `index.html` in a browser.
2. Open your `H10.bin`. Choose an area on the left or click an app in the preview, and change what you like. The search field finds every setting.
3. Click "Finish" and download the new `H10.bin`.

### 2. Install it on the camera

1. Back up your photos, charge the battery fully and keep the source file.
2. Copy the new `H10.bin` to the top level of the SD card (FAT32). Keep exactly this name.
3. Switch the camera off, unplug the USB cable, insert the card and switch the camera on.
4. Do not press anything until the update has finished. Then delete the file from the card.

### Going back

As long as the camera still starts, install your source file in the same way.
If it no longer starts, you need a 3.3 V SPI programmer (for example CH341A) and the source file or, better, a full copy of the flash memory made beforehand.

## Coloring pages

- **Included:** 36 pages in the folder `coloring/`. The builder offers them as a ready `AUSMAL` folder for the SD card, or you select some to build them into the camera.
- **In the camera:** about 45 pages fit. You can also remove all of them, then the camera only shows the SD card.
- **On the SD card:** the camera shows all JPG files in the folder `AUSMAL`, whatever their names.
- **Your own:** best in landscape 16:9 with bold black lines on white, for example 1920 x 1080 with lines 12 to 15 px wide.

The camera cannot read PNG files. "Create SD card package" in the builder converts your images. If you make the files yourself, use baseline JPEG, 4:2:0, 640 x 360.

## Privacy

Everything runs on your device. A file made with the builder contains your settings so that you can continue later, including the child's name if you entered one. Keep that in mind before you pass it on.

## Status

Tested on a real camera: all functions up to version 1.27, except for the points below.

Only checked in the preview and in simulations so far:
- the simple picture view (1.21) and the smaller gap between flash and printer (1.23)
- the redrawn small app symbols (1.28)
- printed coloring pages without the app symbol (1.25)
- the French, Italian and Spanish camera messages

Version 1.29 only changes the page of the builder. It makes the same firmware as 1.28, apart from the version number.

## Development

There are no dependencies. The tests need Node.js:

```sh
npm test                                        # tests without firmware
KIDCAM_FIRMWARE=/path/to/H10.bin npm test       # all tests
```

| Path | Content |
|---|---|
| `src/profile.js` | everything specific to one firmware version |
| `src/core.js` | reads and changes firmware files |
| `src/app.js` | the page |
| `src/theme.js`, `src/sounds.js` | artwork and sounds, both generated by code |
| `src/gallery.js` | generated from `coloring/` by `python3 tools/make-gallery.py` (needs Pillow) |
| `src/maze.js` | generated from `tests/maze.s` by `python3 tools/make-maze.py` (needs Pillow) |
| `tests/*.s` | machine code of the photo mode, holding OK, the coloring pages, the print question, the video bar, picture frames, the song title and the list of songs (GNU assembler for or1k) |
| `docs/firmware-format.md` | [the file format](docs/firmware-format.md) |

## License and credits

The builder is under the [MIT License](LICENSE). This does not cover the camera font (see below) and the firmware of the camera.

- The coloring pages were made with Gemini Helium.
- The camera font is a bitmap made from Poppins, Copyright 2020 The Poppins Project Authors. It stays under the [SIL Open Font License 1.1](src/font-license.txt).
- The builder was developed with the help of Claude.
