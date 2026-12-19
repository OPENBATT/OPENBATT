const vscode = require('vscode');
const fs = require('node:fs');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const launch = promisify(execFile);

// Windows: launch Bambu Studio directly, since .3mf is often associated with another app.
function findWindowsExe() {
  const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'],
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs')].filter(Boolean);
  for (const root of roots) {
    const exe = path.join(root, 'Bambu Studio', 'bambu-studio.exe');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('bambu-studio.exe not found under Program Files.');
}

function launchDetached(exe, ...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(exe, args, { detached: true, stdio: 'ignore', windowsHide: false });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); resolve(); });
  });
}

async function openLinux(file) {
  const override = vscode.workspace.getConfiguration('bambuOpener').get('linuxExecutable');
  if (override) {
    if (!path.isAbsolute(override)) throw new Error('Set bambuOpener.linuxExecutable to an absolute path.');
    return launchDetached(override, file);
  }
  // Ignore relative PATH entries so a project cannot supply the launcher.
  const dirs = (process.env.PATH || '').split(':').filter(path.isAbsolute);
  for (const dir of dirs) {
    for (const name of ['bambu-studio', 'bambustudio', 'BambuStudio']) {
      try { return await launchDetached(path.join(dir, name), file); }
      catch (error) {
        if (!['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) throw error;
      }
    }
  }
  const id = 'com.bambulab.BambuStudio';
  for (const dir of dirs) {
    const flatpak = path.join(dir, 'flatpak');
    try { await launch(flatpak, ['info', id], { timeout: 5000 }); }
    catch (error) {
      if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) continue;
      break;
    }
    return launchDetached(flatpak, 'run', '--file-forwarding', id, '@@', file, '@@');
  }
  throw new Error('Install Bambu Studio or set bambuOpener.linuxExecutable to the full executable or AppImage path.');
}

// Close the placeholder tab once VS Code has finished opening it. Disposing the
// webview from inside resolveCustomEditor races VS Code and shows
// "OverlayWebview has been disposed" when the app launches quickly.
function closePlaceholder(uri, viewType, panel) {
  setTimeout(async () => {
    try {
      const tabs = vscode.window.tabGroups.all.flatMap(g => g.tabs).filter(t =>
        t.input instanceof vscode.TabInputCustom && t.input.viewType === viewType &&
        t.input.uri.toString() === uri.toString());
      if (tabs.length) await vscode.window.tabGroups.close(tabs);
      else panel.dispose();
    } catch { /* tab already gone */ }
  }, 150);
}

exports.activate = context => {
  const script = context.asAbsolutePath('open-bambu.sh');
  async function openProject(uri) {
    if (uri?.scheme !== 'file' || !/\.3mf$/i.test(uri.fsPath))
      throw new Error('Select a local .3mf file.');
    if (process.platform === 'darwin') return launch('/bin/bash', [script, uri.fsPath]);
    if (process.platform === 'win32') return launchDetached(findWindowsExe(), uri.fsPath);
    if (process.platform === 'linux') return openLinux(uri.fsPath);
    throw new Error('Supported on Linux, macOS and Windows.');
  }
  function report(error) {
    vscode.window.showErrorMessage('Could not open in Bambu Studio. ' + (error.stderr?.trim() || error.message));
  }
  context.subscriptions.push(
    vscode.commands.registerCommand('openbatt.bambuOpener.open', uri => openProject(uri).catch(report)),
    vscode.window.registerCustomEditorProvider('openbatt.bambuOpener', {
      openCustomDocument(uri) { return {uri, dispose() {}}; },
      async resolveCustomEditor(document, panel) {
        panel.webview.html = '<p>Opening in Bambu Studio…</p>';
        try { await openProject(document.uri); }
        catch (error) { report(error); }
        finally { closePlaceholder(document.uri, 'openbatt.bambuOpener', panel); }
      }
    })
  );
};
