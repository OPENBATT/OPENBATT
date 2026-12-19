const vscode = require('vscode');
const fs = require('node:fs');
const path = require('node:path');
const {execFile, spawn} = require('node:child_process');
const { promisify } = require('node:util');
const launch = promisify(execFile);

function launchDetached(exe, ...args) {
  return new Promise((resolve, reject) => {
    const child = spawn(exe, args, { detached: true, stdio: 'ignore' });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); resolve(); });
  });
}

function findWindowsExe() {
  const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'],
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs')].filter(Boolean);
  for (const root of roots) {
    const exe = path.join(root, 'SolidCraft', 'solidcraft.exe');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('solidcraft.exe not found under Program Files.');
}

function openFile(file, done) {
  if (process.platform === 'darwin')
    return execFile('/usr/bin/open', ['-b', 'io.tangencylabs.solidcraft', file], done);
  if (process.platform === 'win32') {
    try { return launchDetached(findWindowsExe(), file).then(() => done(null), done); }
    catch (error) { return done(error); }
  }
  if (process.platform === 'linux') return openLinux(file).then(() => done(null), done);
  done(new Error('Supported on Linux, macOS and Windows.'));
}

async function openLinux(file) {
  const override = vscode.workspace.getConfiguration('solidcraftOpener').get('linuxExecutable');
  if (override) {
    if (!path.isAbsolute(override)) throw new Error('Set solidcraftOpener.linuxExecutable to an absolute path.');
    return launchDetached(override, file);
  }
  // Ignore relative PATH entries so a project cannot supply the launcher.
  const dirs = (process.env.PATH || '').split(':').filter(path.isAbsolute);
  for (const dir of dirs) {
    for (const name of ['solidcraft']) {
      try { return await launchDetached(path.join(dir, name), file); }
      catch (error) {
        if (!['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) throw error;
      }
    }
  }
  const id = 'io.tangencylabs.solidcraft';
  for (const dir of dirs) {
    const flatpak = path.join(dir, 'flatpak');
    try { await launch(flatpak, ['info', id], { timeout: 5000 }); }
    catch (error) {
      if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) continue;
      break;
    }
    return launchDetached(flatpak, 'run', '--file-forwarding', id, '@@', file, '@@');
  }
  throw new Error('Install SolidCraft or set solidcraftOpener.linuxExecutable to the full executable or AppImage path.');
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
  function validate(uri) {
    if (uri?.scheme !== 'file' || !/\.sc$/i.test(uri.fsPath))
      throw new Error('Select a local .sc file.');
  }
  function report(error) {
    if (error) vscode.window.showErrorMessage('Could not open SolidCraft. ' + error.message);
  }
  const provider = {
    openCustomDocument(uri) {
      validate(uri);
      return {uri, dispose() {}};
    },
    resolveCustomEditor(doc, panel) {
      panel.webview.html = '<p>Opening in SolidCraft…</p>';
      openFile(doc.uri.fsPath, error => {
        report(error);
        closePlaceholder(doc.uri, 'openbatt.solidcraftOpener', panel);
      });
    }
  };
  context.subscriptions.push(
    vscode.commands.registerCommand('openbatt.solidcraftOpener.open', uri => {
      try { validate(uri); return openFile(uri.fsPath, report); }
      catch (error) { report(error); }
    }),
    vscode.window.registerCustomEditorProvider('openbatt.solidcraftOpener', provider)
  );
};
