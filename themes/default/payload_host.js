// themes/default/payload_host.js — Payload browser.
//
// Lists every .elf/.bin/.js file found in the payload folders and launches the
// selected one. Rendering goes through the shared helpers in core/ui.js; this
// file only owns the filesystem scan and the launch rules.

(function () {
  if (typeof libc_addr === 'undefined') include('userland.js');
  if (typeof lang === 'undefined') include('languages.js');
  include('check-jailbroken.js');

  var is_jailbroken = checkJailbroken();

  // Grid layout (unchanged from the original screen).
  var GRID_START_X = 130;
  var GRID_START_Y = 200;
  var GRID_COLS = 5;
  var GRID_X_SPACING = 340;
  var GRID_Y_SPACING = 90;
  var GRID_BUTTON_W = 300;
  var GRID_BUTTON_H = 80;

  VueUI.initStyles();
  VueUI.clear();
  VueUI.background('menu');
  VueUI.logo(1620, 0, 300, 169);
  if (useImageText) {
    VueUI.image(textImageBase + 'payloadMenu.png', 835, 100, 250, 60);
  } else {
    VueUI.text(lang.payloadMenu, 880, 120, 'title');
  }

  // ---- Filesystem scan ----------------------------------------------------
  fn.register(0x05, 'open_sys', ['bigint', 'bigint', 'bigint'], 'bigint');
  fn.register(0x06, 'close_sys', ['bigint'], 'bigint');
  fn.register(0x110, 'getdents', ['bigint', 'bigint', 'bigint'], 'bigint');
  fn.register(0x03, 'read_sys', ['bigint', 'bigint', 'bigint'], 'bigint');

  var scanPaths = ['/download0/payloads'];
  if (is_jailbroken) {
    scanPaths.push('/data/payloads');
    for (var i = 0; i <= 7; i++) {
      scanPaths.push('/mnt/usb' + i + '/payloads');
    }
  }
  log('Scanning paths: ' + scanPaths.join(', '));

  var PAYLOAD_EXT = ['.elf', '.bin', '.js'];
  var fileList = [];

  function isPayloadFile(name) {
    var lower = name.toLowerCase();
    for (var k = 0; k < PAYLOAD_EXT.length; k++) {
      if (lower.endsWith(PAYLOAD_EXT[k])) return true;
    }
    return false;
  }

  // Read a directory entry list and append matching files to fileList.
  function scanPath(currentPath) {
    log('Scanning ' + currentPath + ' for files...');
    var path_addr = mem.malloc(256);
    var buf = mem.malloc(4096);
    for (var i = 0; i < currentPath.length; i++) {
      mem.view(path_addr).setUint8(i, currentPath.charCodeAt(i));
    }
    mem.view(path_addr).setUint8(currentPath.length, 0);

    var fd = fn.open_sys(path_addr, new BigInt(0, 0), new BigInt(0, 0));
    if (fd.eq(new BigInt(0xffffffff, 0xffffffff))) {
      log('Failed to open ' + currentPath);
      return;
    }

    var count = fn.getdents(fd, buf, new BigInt(0, 4096));
    if (!count.eq(new BigInt(0xffffffff, 0xffffffff)) && count.lo > 0) {
      var offset = 0;
      while (offset < count.lo) {
        var d_reclen = mem.view(buf.add(new BigInt(0, offset + 4))).getUint16(0, true);
        var d_type = mem.view(buf.add(new BigInt(0, offset + 6))).getUint8(0);
        var d_namlen = mem.view(buf.add(new BigInt(0, offset + 7))).getUint8(0);
        var name = '';
        for (var j = 0; j < d_namlen; j++) {
          name += String.fromCharCode(mem.view(buf.add(new BigInt(0, offset + 8 + j))).getUint8(0));
        }
        if (d_type === 8 && name !== '.' && name !== '..' && isPayloadFile(name)) {
          fileList.push({ name: name, path: currentPath + '/' + name });
          log('Added file: ' + name + ' from ' + currentPath);
        }
        offset += d_reclen;
      }
    }
    fn.close_sys(fd);
  }

  for (var p = 0; p < scanPaths.length; p++) {
    scanPath(scanPaths[p]);
  }
  log('Total files found: ' + fileList.length);

  // ---- Launch rules -------------------------------------------------------
  function currentTheme() {
    return (typeof CONFIG !== 'undefined' && CONFIG.theme) ? CONFIG.theme : 'default';
  }

  function goBack() {
    log('Going back to main menu...');
    try {
      include('themes/' + currentTheme() + '/main.js');
    } catch (e) {
      log('ERROR loading main.js: ' + e.message);
      if (e.stack) log(e.stack);
    }
  }

  function runExternalScript(filePath) {
    log('Reading external JavaScript file: ' + filePath);
    var p_addr = mem.malloc(256);
    for (var i = 0; i < filePath.length; i++) {
      mem.view(p_addr).setUint8(i, filePath.charCodeAt(i));
    }
    mem.view(p_addr).setUint8(filePath.length, 0);

    var fd = fn.open_sys(p_addr, new BigInt(0, 0), new BigInt(0, 0));
    if (fd.eq(new BigInt(0xffffffff, 0xffffffff))) {
      log('ERROR: Could not open file for reading!');
      return;
    }
    var bufSize = 1024 * 1024;
    var buf = mem.malloc(bufSize);
    var read_len = fn.read_sys(fd, buf, new BigInt(0, bufSize));
    fn.close_sys(fd);

    var len = read_len instanceof BigInt ? read_len.lo : read_len;
    var scriptContent = '';
    log('File read size: ' + len + ' bytes');
    for (var j = 0; j < len; j++) {
      scriptContent += String.fromCharCode(mem.view(buf).getUint8(j));
    }
    log('Executing via eval()...');
    // eslint-disable-next-line no-eval
    eval(scriptContent);
  }

  function launchPayload(entry) {
    if (!entry) return;
    log('Selected: ' + entry.name + ' from ' + entry.path);
    try {
      if (entry.name.toLowerCase().endsWith('.js')) {
        if (entry.path.startsWith('/download0/')) {
          log('Including JavaScript file: ' + entry.name);
          include('payloads/' + entry.name);
        } else {
          runExternalScript(entry.path);
        }
      } else {
        log('Loading binloader.js...');
        include('binloader.js');
        var binloader = binloader_init();
        log('Loading payload from: ' + entry.path);
        binloader.bl_load_from_file(entry.path);
      }
    } catch (e) {
      log('ERROR: ' + e.message);
      if (e.stack) log(e.stack);
    }
  }

  // ---- Menu ---------------------------------------------------------------
  function displayName(name) {
    return name.length > 30 ? name.substring(0, 27) + '...' : name;
  }

  var items = fileList.map(function (entry) {
    return { label: displayName(entry.name), action: entry };
  });

  var menu = VueUI.createGrid({
    items: items,
    startX: GRID_START_X,
    startY: GRID_START_Y,
    cols: GRID_COLS,
    xSpacing: GRID_X_SPACING,
    ySpacing: GRID_Y_SPACING,
    buttonWidth: GRID_BUTTON_W,
    buttonHeight: GRID_BUTTON_H,
    zoom: true,
    onActivate: function (item) { launchPayload(item.action); },
    onKey: function (keyCode) {
      if (keyCode === VueUI.backKey()) { goBack(); return true; }
      return false;
    }
  });
  void menu;

  VueUI.text(jsmaf.circleIsAdvanceButton ? 'X to go back' : 'O to go back', 890, 1000, 'white');
  VueUI.credit();

  jsmaf.onKeyDown = function (keyCode) {
    log('Key pressed: ' + keyCode);
    menu.handleKey(keyCode);
  };

  log('Interactive UI loaded!');
  log('Total elements: ' + jsmaf.root.children.length);
  log('Buttons: ' + items.length);
})();
