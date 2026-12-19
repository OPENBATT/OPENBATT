# Open in Bambu Studio

Right-click a local `.3mf` file in the VS Code Explorer and choose **Open in Bambu Studio**. This lets you keep another slicer as the system default.

## Optional single-click opening

Use **Open With…** to select Bambu Studio for one file. To make it the default, merge this entry into your VS Code user settings.

```json
{
  "workbench.editorAssociations": {
    "*.3mf": "openbatt.bambuOpener"
  }
}
```

Remove the entry to restore the previous behaviour. With this association VS Code may open the desktop app when previewing files too.

## Requirements

Install Bambu Studio separately and open a trusted local workspace. Remote files and browser-based VS Code are unsupported.

On Linux, the extension searches PATH for bambu-studio, bambustudio, BambuStudio, then checks Flatpak (`com.bambulab.BambuStudio`). For an AppImage or custom installation, set `bambuOpener.linuxExecutable` in User Settings to its absolute executable path. Use a full path without shell arguments. If VS Code itself runs in a sandbox, it needs access to the application and file.

On Windows, install Bambu Studio in Program Files or the per-user Programs folder. On macOS, install the desktop app normally.

This independent community extension launches local software. It does not upload your files.
