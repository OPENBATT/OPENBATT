const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { EventEmitter } = require('node:events');

for (const [key, ext, exe, id] of [
  ['bambu', '3mf', 'bambu-studio', 'com.bambulab.BambuStudio'],
  ['solidcraft', 'sc', 'solidcraft', 'io.tangencylabs.solidcraft']
]) {
  const source = fs.readFileSync(path.join(__dirname, key+'-opener', 'extension.js'), 'utf8');
  const file = "/tmp/a test & $(echo hi).'." + ext;
  async function run(platform, installed, override, scheme = 'file', menu = false, fsPath = file) {
    let provider, open;
    const calls = [], errors = [];
    const vscode = {
      workspace: {getConfiguration(section) {
        assert.equal(section, key+'Opener');
        return {get: () => override};
      }},
      commands: {registerCommand(name, handler) {
        assert.equal(name, 'openbatt.' + key + 'Opener.open');
        open = handler;
      }},
      window: {
        registerCustomEditorProvider(name, p) {
          assert.equal(name, 'openbatt.' + key + 'Opener');
          provider = p;
        },
        showErrorMessage(msg) { errors.push(msg); }
      }
    };
    const child = {
      spawn(cmd, args) {
        const c = new EventEmitter();
        c.unref = () => {};
        calls.push([cmd, ...args]);
        queueMicrotask(() => c.emit('spawn'));
        return c;
      },
      execFile(cmd, args, ...rest) {
        if (args[0] !== 'info') calls.push([cmd, ...args]);
        rest.pop()(args[0] === 'info' && installed !== 'flatpak' ? new Error('missing') : null);
      }
    };
    const spawn = child.spawn;
    child.spawn = (cmd, args) => {
      if (platform === 'linux' && cmd !== '/bin/'+installed && cmd !== override) {
        const c = new EventEmitter();
        queueMicrotask(() => c.emit('error', Object.assign(new Error(), {code:'ENOENT'})));
        return c;
      }
      return spawn(cmd, args);
    };
    const exports = {};
    vm.runInNewContext(source, {exports, process: {platform, env:{PATH:'.:/bin', ProgramFiles:'/apps'}},
      require: name => ({vscode, 'node:child_process':child, 'node:fs':{existsSync:()=>true}}[name] || require(name)),
      setTimeout() {}});
    exports.activate({asAbsolutePath:f=>'/ext/'+f, subscriptions:[]});
    if (menu) await open({scheme, fsPath});
    else {
      const doc = provider.openCustomDocument({scheme, fsPath});
      await provider.resolveCustomEditor(doc, {webview:{}});
    }
    await new Promise(resolve=>setImmediate(resolve));
    return {calls, errors};
  }
  test(key+' native Linux, AppImage and Flatpak', async () => {
    const custom = '/opt/My App.AppImage';
    for (const [install, override, expected] of [
      [exe, '', ['/bin/'+exe,file]],
      [exe, custom, [custom,file]],
      ['flatpak','',['/bin/flatpak','run','--file-forwarding',id,'@@',file,'@@']]
    ]) assert.deepEqual(await run('linux',install,override), {calls:[expected],errors:[]});
  });
  test(key+' missing app, invalid override and remote file', async () => {
    for (const override of ['', './relative']) {
      const result = await run('linux',null,override);
      assert.equal(result.calls.length,0);
      assert.match(result.errors[0], /linuxExecutable/);
    }
    try { assert.equal((await run('linux',exe,'','vscode-remote')).errors.length,1); }
    catch (err) { assert.match(err.message,/local/); }
  });
  test(key+' Explorer command accepts only local matching files', async () => {
    assert.deepEqual((await run('linux',exe,'','file',true)).calls, [['/bin/'+exe,file]]);
    for (const [scheme, name] of [['file',file+'.txt'], ['vscode-remote',file]]) {
      const result = await run('linux',exe,'',scheme,true,name);
      assert.equal(result.calls.length,0);
      assert.equal(result.errors.length,1);
    }
  });
  test(key+' Windows and macOS', async () => {
    for (const platform of ['win32','darwin']) {
      const {calls,errors} = await run(platform);
      assert.equal(errors.length,0);
      assert.equal(calls.length,1);
      assert.equal(calls[0].at(-1),file);
      assert.match(calls[0][0],platform==='win32'? /\.exe$/ : /^\/(bin\/bash|usr\/bin\/open)$/);
    }
  });
}

for (const [key, pattern] of [['solidcraft', '*.[sS][cC]'], ['bambu', '*.3[mM][fF]']]) {
  test(key + ' registers a default editor with the existing association ID', () => {
    const {contributes} = require('./' + key + '-opener/package.json');
    const [editor] = contributes.customEditors;
    assert.equal(editor.priority, 'default');
    assert.equal(editor.viewType, 'openbatt.' + key + 'Opener');
    assert.deepEqual(editor.selector, [{filenamePattern: pattern}]);
  });
}
