![Double-click a .3mf file in VS Code to open it in Bambu Studio](https://raw.githubusercontent.com/OPENBATT/OPENBATT/main/tools/vscode/bambu-opener/demo.gif)

## Editor preferences

This extension registers Bambu Studio as a default editor in VS Code. An explicit VS Code editor association takes precedence. If several editors claim the same files, VS Code may ask you to choose.

To keep using a different editor, choose **Open With… → Configure Default Editor** in Explorer. For a one-off launch, right-click the file and choose **Open in Bambu Studio**.

The extension leaves your operating system defaults unchanged and launches Bambu Studio directly.

If Explorer opens previews with one click, that click can also launch Bambu Studio.

## Requirements

Install Bambu Studio separately and open a trusted local workspace. Remote files and browser-based VS Code are unsupported.

On Linux, the extension searches PATH for bambu-studio, bambustudio, BambuStudio, then checks Flatpak (`com.bambulab.BambuStudio`). For an AppImage or custom installation, set `bambuOpener.linuxExecutable` in User Settings to its absolute executable path. Use a full path without shell arguments. If VS Code itself runs in a sandbox, it needs access to the application and file.

On Windows, install Bambu Studio in Program Files or the per-user Programs folder. On macOS, install the desktop app normally.

This independent community extension launches local software. It does not upload your files.
