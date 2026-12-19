# Open in SolidCraft

Right-click a local `.sc` file in the VS Code Explorer and choose **Open in SolidCraft**. Scala scripts also use this suffix. Keep the right-click command if you work with both formats.

## Optional single-click opening

Use **Open With…** to select SolidCraft for one file. To make it the default, merge this entry into your VS Code user settings.

```json
{
  "workbench.editorAssociations": {
    "*.sc": "openbatt.solidcraftOpener"
  }
}
```

Remove the entry to restore the previous behaviour. With this association VS Code may open the desktop app when previewing files too.

## Requirements

Install SolidCraft separately and open a trusted local workspace. Remote files and browser-based VS Code are unsupported.

On Linux, the extension searches PATH for solidcraft, then checks Flatpak (`io.tangencylabs.solidcraft`). For an AppImage or custom installation, set `solidcraftOpener.linuxExecutable` in User Settings to its absolute executable path. Use a full path without shell arguments. If VS Code itself runs in a sandbox, it needs access to the application and file.

On Windows, install SolidCraft in Program Files or the per-user Programs folder. On macOS, install the desktop app normally.

This independent community extension launches local software. It does not upload your files.
