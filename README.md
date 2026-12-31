# KidCam Firmware Builder

**English** · [Deutsch](README.de.md)

Turns a kids' thermal print camera into a friendly, simple camera for children. With coloring pages, mazes and a flashlight.
You decide how much it can do: only the basics, or expert modes with effects, picture frames and more.
You open your firmware file in the browser, change what you like and download a new file. Nothing is uploaded, nothing has to be installed.

**[Open the KidCam Firmware Builder](https://martinh87.github.io/kidcam-builder/)**

![Four camera screens: power on, main menu, settings and power off](docs/images/screens-en.png)

> [!WARNING]
> Use at your own risk. A wrong or interrupted update can make the camera unusable.
> The builder only accepts the one firmware listed under [Supported camera](#supported-camera).

## What it can do

### As simple or as advanced as you like

The main goal is a friendly, simple camera that children can use on their own: few buttons, clear pictures, nothing they can change by accident.
Many functions can be switched off or on one by one, so the camera can grow with your child:

| | Simple | Expert mode or everything |
|---|---|---|
| Photo | flash and zoom only | plus picture frames and photo effects, or all original functions |
| Video | light, time and battery only | plus slow motion, time lapse and effects, or all original functions |
| Main menu | only the apps you choose, 2 to 6 | up to 6 apps |
| Settings | only the entries you choose, all others keep a fixed value | all entries |
| Printing | asks before it prints | prints right after the photo |

### The apps

![Nine screens: photo with picture frame, my pictures, video, music, list of songs, coloring, maze, flashlight and main menu](docs/images/apps-en.png)

- **Photo:** clean display, flash and zoom on the arrow buttons. In expert mode, picture frames in the live view, in the photo and on the print, included or your own.
- **My pictures:** only counter and battery, videos have a large, round play button. Hold the back button to jump from the photo mode to the latest picture and back. Pressing the shutter button there leads straight to the camera; only the next press takes a photo.
- **Video:** simple display with light, time and battery. In expert mode, slow motion, time lapse and effects with their names.
- **Music:** plays MP3 files from the SD card. Large buttons, title, volume and time, and a list of songs that marks the current one.
- **Coloring:** pictures to print and color, built into the camera or on the SD card, in random order. 36 pages are included.
- **Maze:** the camera makes up new mazes to print, again and again. Three levels shown as stars, and eight picture pairs such as dog and bone.
- **Flashlight:** turns the white light of the camera into a small lamp.

A small symbol at the top left shows which app is open. Only the flashlight has none.

### Flashlight

![The flashlight in the five designs, above asleep with the light off, below awake with the light on](docs/images/torch-en.png)

- OK turns the light on and off. The figure on the display sleeps while it is off.
- The display is dimmed to its lowest brightness so that it does not dazzle. When you leave, the brightness from the settings returns.
- The light goes off by itself after five minutes, and also when you leave. While it is on, the camera does not switch itself off.
- The back button leads to the main menu, the shutter button straight to the camera.

The light is not very bright, but it helps in dark rooms. You add the flashlight in the area "Main menu".

### Five designs

![Main menu and start picture in the five designs calm, animal friends, blob monsters, paper craft and pixel game](docs/images/designs-en.png)

The menu, the start picture and the other screens come in five designs, each in the colour of your camera. Only the selected one gets into the camera.

The start picture greets your child by name or, as "Lost & Found", shows a contact in case the camera gets lost. To leave enough time for reading, it can stay 2, 3 or 5 seconds longer.

If you like, the camera starts right in the photo mode after the start picture instead of the main menu. In the settings, the left and right buttons turn the pages.

### Look, sounds and language

- Calm, child-friendly artwork for all screens, with the child's name if you like
- Mascot and backgrounds in the colour of the camera: light blue, light green, pink, purple, dark gray or colourful
- The selected entry in the menu has a blinking frame, or it is coloured and the others are gray
- Own pictures for power on and power off, a rounder font, a calmer charging animation
- Soft sounds or your own WAV/MP3 files; the menu music can be switched off
- Clearer messages in English, German, French, Italian and Spanish, every text can be edited

### Printing

- "Print?" question after a photo when automatic printing is on
- Automatic printing is only switched by holding the printer button, not by a short press
- Plain messages without "Jarvis" and "Promt"

### Safety

- The preview is drawn from the finished firmware file
- Files made with the builder can be opened again to continue
- Settings > Version shows your own text and, below it, the original version

### For older kids and adults: KidCam Pro

[KidCam Pro](https://martinh87.github.io/kidcam-pro/) is a separate project for the same camera, with all photo, video and music functions and three designs of its own. Since 2.0 both programs share the same version number.

## Supported camera

| File | Version shown on the camera |
|---|---|
| `H10.bin` | `SBY-H10-260626_B-V2` |

Look under Settings > Version. A camera that already runs a firmware from the builder shows this version in the second line.

**No firmware is included**, you need your own `H10.bin`. The supported file was shared by [u/level27geek](https://www.reddit.com/user/level27geek/) in the community r/ThermalPrintCameras: [post with the download](https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/comment/19szile6pvssj/), [whole discussion](https://www.reddit.com/r/ThermalPrintCameras/comments/1y205zz/my_overview_of_greenkinder_compact_camera/). Many thanks for reading it out and sharing it, without that work this project would not exist! The rights to the firmware belong to its authors, so please do not commit or attach firmware files here.

This is a private hobby project. It is not connected with the manufacturer of the camera.

Files are recognised by their SHA-256 checksum. Everything unknown is refused, to protect your camera.

## How to use it

![The builder: areas on the left, the settings of one area in the middle, live preview on the right](docs/images/builder-en.png)

### 1. Make the file

1. Open the [builder](https://martinh87.github.io/kidcam-builder/). To use it without internet, download this repository (Code > Download ZIP), unpack it and open `index.html` in a browser.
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

- **Included:** 36 pages in the folder `coloring/`. The builder offers them as a ready `COLORS` folder for the SD card, or you select some to build them into the camera.
- **In the camera:** about 45 pages fit. You can also remove all of them, then the camera only shows the SD card.
- **On the SD card:** the camera shows all JPG files in the folder `COLORS`, whatever their names. Up to version 1.29 the folder was called `AUSMAL`; rename it on your card when you update.
- **Your own:** best in landscape 16:9 with bold black lines on white, for example 1920 x 1080 with lines 12 to 15 px wide.

The camera cannot read PNG files. "Create SD card package" in the builder converts your images. If you make the files yourself, use baseline JPEG, 4:2:0, 640 x 360.

## Privacy

Everything runs on your device. A file made with the builder contains your settings so that you can continue later, including the child's name if you entered one. Keep that in mind before you pass it on.

## Status

Tested on a real camera: all functions up to version 1.32, the five designs, five entries in the main menu, the start picture that stays longer (1.38), the flashlight in the calm design and the change to the camera with the shutter button (2.1).

Not yet checked by native speakers: the French, Italian and Spanish camera messages.

## Development

There are no dependencies. The tests need Node.js:

```sh
npm test                                        # tests without firmware
KIDCAM_FIRMWARE=/path/to/H10.bin npm test       # all tests
node tools/pictures.mjs /path/to/H10.bin        # pictures of this README (Edge or Chrome)
```

| Path | Content |
|---|---|
| `src/profile.js` | everything specific to one firmware version |
| `src/core.js` | reads and changes firmware files |
| `src/app.js` | the page |
| `src/theme.js`, `src/designs.js`, `src/sounds.js` | artwork (calm design and symbols, the other designs) and sounds, all generated by code |
| `src/gallery.js` | generated from `coloring/` by `python3 tools/make-gallery.py` (needs Pillow) |
| `src/maze.js` | generated from `tests/maze.s` by `python3 tools/make-maze.py` (needs Pillow) |
| `tests/*.s` | machine code of the photo mode, holding OK, the coloring pages, the print question, the video bar, picture frames, the song title and the list of songs (GNU assembler for or1k); `torch.s` and `shutter.s` are for `tools/asm.js` of KidCam Pro |
| `docs/firmware-format.md` | [the file format](docs/firmware-format.md) |

## License and credits

The builder is under the [MIT License](LICENSE). This does not cover the camera font (see below) and the firmware of the camera.

- The coloring pages were made with Gemini Helium.
- The camera font is a bitmap made from Poppins, Copyright 2020 The Poppins Project Authors. It stays under the [SIL Open Font License 1.1](src/font-license.txt).
- The builder was developed with the help of Claude.
