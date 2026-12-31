# Firmware format (SBY-H10-260626_B-V2)

Notes on the supported file (see [README](../README.md#supported-camera)). Found by static analysis; what the builder uses was confirmed on a camera. All values are little endian, offsets are file offsets. CPU: OpenRISC (or1knd, no delay slots).
Code and data are linked at file offset + `0x6000000`; `.data` runs at `0x208xxxx` (file offset = address + `0x4002e00` - `0x6000000`).

| Offset | Content |
|---|---|
| `0x04` | magic `BLDR` |
| `0x09` | `n`; checksum at `n * 16`, build timestamp (Unix time) behind it |
| `0x18` / `0x1c` | start sector and sector count of the resources |
| `0x90b2c` | settings list: count, then pointer, then 17 entries of 20 bytes |
| `0x115598` | main menu: 6 x { image resource, task } |
| `0x118868` | factory defaults: { key, value }, text ids are `0x81000000 + id` |
| `0x2df000` | stored settings: 127 values by key number, word 127 = sum of them (`0xaa55aa55` if 0). Active after every update |
| `0x15a200` | resource table: 81 x { offset, size }, offset relative to the table |

## Main menu

A timer switches between the image of the selected entry and image 26 (nothing selected); that is the blinking. Pressing a button also shows image 26 for a moment.
The function at `0x57ac0` draws the image; without the branch at `0x57ae4` it always draws the selected entry.

## Resources

12 settings background, 15 power on, 16 power off, 20-26 main menu (one full image per selected entry, 26 = none selected),
56-70 coloring pages (640x360), 77 glyphs (1 bit), 78 texts in 6 languages, 80 palette (RGB565).
Images are baseline JPEGs, 4:2:0.

## Update from SD card

The camera looks for `H10.bin` at startup, before the main menu opens. It checks the magic and compares checksum and timestamp of the
file with the installed firmware; if either differs, it installs the file. Sectors are read back and compared, the header is written last.

The checksum at `0x10` does not have to match: a changed file with the old checksum and a new timestamp is installed and starts
(confirmed on a camera). How it is calculated is unknown.

## Memory

Flash is mapped at `0x06000000`. The program is copied to RAM at `0x02000000` (from file offset `0x2e00`) and runs there; strings, window
layouts and resources are read from flash. `0x276400`-`0x2dec00` is an unused part of the resource area. Photos taken without a card
follow behind `0x2e0000`.
The number of valid resource ids comes from the offset of resource 0. Moving resource 0 away makes room for more table entries.

## Photo mode

Key messages: `0x14` up, `0x15` down, `0x16` left, `0x17` right, `0x21`/`0x22` up/down held. State 0 = pressed, 1 = repeat, 2 = released. More keys: `0x13` OK, `0x1a` back, `0x1c` shutter, `0x1e` menu.
The list of the 9 keys is at `0x13dc`: 9 x { u32 resistor in ohms, u16 message, u16 message when held, u16 hold time, u16 0 }. With hold time 0 a key reports immediately and then repeats.
Otherwise the short message is sent on release, and the held message after the hold time (30 = about 0.6 s). The printer button is `0x1b`, held `0x20`; no window uses `0x20` in the original. In photo mode `0x1b` switches automatic printing (`0x63158`), so the builder only changes that entry to `0x20`.
Message tables are { u32 message, u32 handler }, `0x23` ends them. Table pointers: photo window `0x926a0`, picture window `0x924cc`.
Size of pictures on the display: `0x2025cb8` (r3 = width << 8 | height of the format). The setting at `0x1380` is 16:9, so photos and coloring pages use 320 x 180 of 320 x 240; `0x403` gives the whole display (mazes).
A mode is started with `0x604a3e0` (r3 = task: 2 main menu, 4 photo, 5 pictures, 10 settings); the change happens after the current message.
Holding the back button uses this (`tests/quick-view.s`): it calls the original handler of that button, which stops everything, and then changes the next task.
The window layout at `0x11739c` has 26 entries of 40 bytes; elements that are left out are ignored by the program.
The layout of the picture window at `0x116810` has 17 elements: 0 mode, 1 SD card, 2 its size, 3 file name, 4 counter, 5-7 progress and times of a video, 8 play, 9 image size, 10 battery, 11 speed, 12 volume, 13 printer, 14-16 print message. Hidden elements are still painted (transparent) in the order of the list, so 14 wipes the middle of the screen: the play button has to be the last element. The date is part of the photo itself.

## Shutter button in the pictures, flashlight

The original picture window ignores the shutter button. Its message table has no room, so the builder writes a longer copy to `0x53060` and the handler to `0x53000` (`tests/shutter.s`). Like the held back button, it calls the original back handler (`0x5eb28`) and then changes the next task to 4.
Tasks are registered at startup with `0x4a200` (r3 = number, r4 = { name, 0, open, close, idle }). Number 7 is free; the flashlight uses it (`tests/torch.s` at `0x52200`, hooked into the last registration at `0x4a384`). Both places are unreachable game code.
The white light is port 3, bit 7: `0x6160` (r3 = 3, r4 = 128, r5 = 1 on, 0 off). It has no brightness levels. `0x4c90c` (r3 = 1 to 8, r4 = 8) sets the brightness of the display without changing the setting (key `0x19`), `0x4ba1c` (r3 = 1) restarts the time until the camera switches itself off.
The two pictures are resources 54 (off) and 55 (on), which belonged to a game that no menu can open.

## Sounds

Resources 0-7 are WAV files (PCM, mono, 16 bit): 0 shutter, 1 power on, 2 power off, 3 key click and countdown, 4 music that is repeated while the main menu is open.

## Automatic printing

Byte `0x2099604 + 457` is 0 when the print mode setting (key `0x20`) is Off, else the camera prints right after a photo. The picture waits in a buffer (pointer at `0x2099604 + 488`), the print function `0x60612e8` is called from two places in the photo window.
With automatic printing the live view is stopped before the photo (`0x6044690`) and started again after printing (`0x60445c0`, argument 255). If the picture is not printed, that call is needed too, or the camera hangs and restarts.
Switching it on in photo mode shows a popup with the name of the print mode (`0x63258`), for example "Jarvis", a dithering method. The symbol in the top bar (element 19) shows the state as well.
While printing, two text elements appear: title (text `0x56`, "Prompt") and message (text `0xc5`), ids 23/24 in photo mode, 15/16 in pictures and coloring.
The builder puts a question in between and uses the "lock file" window, which nothing else opens. Its setting uses key `0x16`, which has no function in this firmware.

## Undo block

Files made with the builder end (inside the free area, before `0x2dec00`) with project JSON, undo runs { u32 offset, u32 length, bytes } and { `KIDCAM01`, u32 position, u32 JSON length, u32 undo length }.

## Version window

The original version text is at `0x11193a`. At startup it is copied to `0x2099763`, the only place that shows it is the window behind Settings > Version.
The window description is at `0x112a5c`, its pointer at `0x912f4`: fields of 40 bytes `{ handler, u16 id, u16 flags, u16 x, y, w, h, 3 words, text, 2 words }`, a field with handler 0 ends the list. `text` is a pointer or `0x81000000 + string id`. A text field shows one line only.
The builder writes a copy with a second text field to `0x55f80` (unreachable game code): own text at y 30, original version at y 66. The original text and its copy at startup stay unchanged.

## Related projects

- https://github.com/ShacchiOrca/2512j-printer-camera
- https://github.com/jonathanperret/vision-print-cam
- https://github.com/tbelbek/luxorparts-kdc030d-re
