![Double-click a .sc file in VS Code to open it in SolidCraft](https://raw.githubusercontent.com/OPENBATT/OPENBATT/main/tools/vscode/solidcraft-opener/demo.gif)

## Editor preferences

This extension registers SolidCraft as a default editor in VS Code. An explicit VS Code editor association takes precedence. If several editors claim the same files, VS Code may ask you to choose.

To keep using a different editor, choose **Open With… → Configure Default Editor** in Explorer. For a one-off launch, right-click the file and choose **Open in SolidCraft**.

The extension leaves your operating system defaults unchanged and launches SolidCraft directly.

If Explorer opens previews with one click, that click can also launch SolidCraft. For Scala scripts, set the default editor for `*.sc` in VS Code to your preferred editor.

## Requirements

Install SolidCraft separately and open a trusted local workspace. Remote files and browser-based VS Code are unsupported.

On Linux, the extension searches PATH for solidcraft, then checks Flatpak (`io.tangencylabs.solidcraft`). For an AppImage or custom installation, set `solidcraftOpener.linuxExecutable` in User Settings to its absolute executable path. Use a full path without shell arguments. If VS Code itself runs in a sandbox, it needs access to the application and file.

On Windows, install SolidCraft in Program Files or the per-user Programs folder. On macOS, install the desktop app normally.

This independent community extension launches local software. It does not upload your files.
