(function () {
  include('languages.js');
  log(lang.loadingMainMenu);

  var selfHealBusy = false;

  var TITLE_LOGO_X = 710;
  var TITLE_LOGO_Y = 30;
  var TITLE_LOGO_W = 500;
  var TITLE_LOGO_H = 282;
  var MENU_CENTER_X = 960;
  var MENU_TOP_Y = 395;
  var MENU_GAP = 100;
  var MENU_BUTTON_W = 480;
  var MENU_BUTTON_H = 76;
  // Derived from the self-heal list so the two can never drift apart.
  var CRITICAL_FILE_COUNT = (typeof selfHealCriticalFiles !== 'undefined' && selfHealCriticalFiles.length)
    ? selfHealCriticalFiles.length
    : 18;

  VueUI.initStyles();
  VueUI.clear();
  VueUI.background('menu');
  VueUI.logo(TITLE_LOGO_X, TITLE_LOGO_Y, TITLE_LOGO_W, TITLE_LOGO_H);

  var status = VueUI.text('', 600, 865, 'white');
  var detail = VueUI.text('', 600, 900, 'white');
  VueUI.credit();

  function setStatus(line, extra) {
    status.text = line || '';
    detail.text = extra || '';
    if (line && typeof log === 'function') log(line + (extra ? ' | ' + extra : ''));
  }

  function showProgress(event) {
    if (!event) return;
    var total = event.total || CRITICAL_FILE_COUNT;
    var count = event.index || 0;
    setStatus(event.message || 'Self Check', count + '/' + total);
  }

  // ---- Self Check & Repair (self-heal) ------------------------------------
  function preloadRecovery(done) {
    var cb = typeof done === 'function' ? done : function () {};
    try {
      if (typeof jsmaf.selfHealCarrierBundle !== 'function') return cb();
      jsmaf.selfHealCarrierBundle(function () {
        var a = ['img/susec/c.js', 'img/susec/e.js', 'img/susec/f.js'], i = 0;
        function n() {
          if (i >= a.length) return cb();
          try {
            fs.read(a[i++], function (e, s) {
              if (!e && typeof s === 'string' && s.indexOf('VUE_WEBKITTY_ROUTES') >= 0) {
                jsmaf.__selfHealAio = s;
                return cb();
              }
              n();
            });
          } catch (x) { n(); }
        }
        n();
      });
    } catch (e) { cb(); }
  }

  function seedAio(cb) {
    function go(v) {
      if (typeof v !== 'string' || v.indexOf('VUE_WEBKITTY_ROUTES') < 0) return cb({ failed: 1, repaired: 0 });
      var a = ['img/susec/c.js', 'img/susec/e.js', 'img/susec/f.js'], i = 0, f = 0, r = 0;
      function n() {
        if (i >= a.length) return cb({ failed: f, repaired: r });
        var p = a[i++];
        fs.read(p, function (e, s) {
          if (!e && s === v) return n();
          fs.write(p, v, function (w) {
            if (w) { f++; return n(); }
            fs.read(p, function (e2, s2) {
              if (!e2 && s2 === v) r++; else f++;
              n();
            });
          });
        });
      }
      n();
    }
    var v = jsmaf.__selfHealAio;
    if (typeof v === 'string') return go(v);
    var q = ['img/susec/c.js', 'img/susec/e.js', 'img/susec/f.js'], k = 0;
    function find() {
      if (k >= q.length) return cb({ failed: 1, repaired: 0 });
      fs.read(q[k++], function (e, s) {
        if (!e && typeof s === 'string' && s.indexOf('VUE_WEBKITTY_ROUTES') >= 0) {
          jsmaf.__selfHealAio = s;
          go(s);
        } else find();
      });
    }
    find();
  }

  function runRepair() {
    if (selfHealBusy) return setStatus('Self Check & Repair busy', 'Please wait.');
    if (typeof jsmaf.selfHealRun !== 'function') return setStatus('Self Check & Repair unavailable', 'Recovery function missing.');
    selfHealBusy = true;
    setStatus('Self Check & Repair started', 'Checking and repairing ' + CRITICAL_FILE_COUNT + ' critical files...');
    jsmaf.selfHealRun(true, showProgress, function (r) {
      seedAio(function (seed) {
        setStatus('Self Check & Repair', 'Verifying all ' + CRITICAL_FILE_COUNT + ' critical files...');
        jsmaf.selfHealRun(false, showProgress, function (c) {
          selfHealBusy = false;
          var ok = c && c.checked === CRITICAL_FILE_COUNT && !c.failed && !c.mismatched && !seed.failed;
          if (ok) setStatus('Self Check & Repair complete', CRITICAL_FILE_COUNT + '/' + CRITICAL_FILE_COUNT + ' verified OK.');
          else setStatus('Self Check & Repair incomplete',
            (c ? c.checked : 0) + '/' + CRITICAL_FILE_COUNT + ' checked - ' + (c ? c.mismatched : 0) + ' mismatch - ' + ((c ? c.failed : 1) + seed.failed) + ' failed.');
        });
      });
    });
  }

  // ---- Actions ------------------------------------------------------------
  function startJailbreak() {
    if (selfHealBusy) return setStatus('Please wait', 'Finish the current operation first.');
    jsmaf.onKeyDown = function () {};
    setStatus('Preparing recovery', 'Loading recovery data before jailbreak...');
    preloadRecovery(function () {
      try {
        log('Loading loader.js...');
        include('loader.js');
      } catch (e) {
        jsmaf.onKeyDown = onKeyDown;
        setStatus('Jailbreak failed to start', e.message || 'Unknown error.');
      }
    });
  }

  function openSettings() {
    var theme = (typeof CONFIG !== 'undefined' && CONFIG.theme) ? CONFIG.theme : 'default';
    try {
      include('themes/' + theme + '/config_ui.js');
    } catch (e) {
      include('themes/default/config_ui.js');
    }
  }

  function activate(action) {
    switch (action) {
      case 'jb': return startJailbreak();
      case 'settings': return openSettings();
      case 'repair': return runRepair();
      case 'exit': return include('includes/kill_vue.js');
    }
  }

  var menu = VueUI.createMenu({
    items: [
      { label: lang.unlock, action: 'jb' },
      { label: lang.settings, action: 'settings' },
      { label: lang.selfCheck, action: 'repair' },
      { label: lang.exit, action: 'exit' }
    ],
    centerX: MENU_CENTER_X,
    topY: MENU_TOP_Y,
    gap: MENU_GAP,
    buttonWidth: MENU_BUTTON_W,
    buttonHeight: MENU_BUTTON_H,
    onActivate: function (item) { activate(item.action); }
  });

  // Any key press cancels a pending Auto Run so the user can never be locked
  // out (e.g. go to Settings and switch Auto Run off).
  var autoRunCancelled = false;

  // Direction repeat protection: a held stick/d-pad sends many events; ignore
  // the same direction within this window so the menu does not skip items.
  var KEY_REPEAT_MS = 160;
  var lastDirCode = 0;
  var lastDirAt = 0;
  function isDirection(code) {
    return code === 4 || code === 5 || code === 6 || code === 7;
  }

  // The handler runs on the next tick of the event loop, never inside the input
  // callback: building Text nodes while the runtime dispatches input can leave
  // them unstyled (falls back to black). Deferring avoids that race.
  var keyPending = false;
  function onKeyDown(keyCode) {
    if (keyPending) return;
    autoRunCancelled = true;
    if (isDirection(keyCode)) {
      var now = Date.now();
      if (keyCode === lastDirCode && now - lastDirAt < KEY_REPEAT_MS) return;
      lastDirCode = keyCode;
      lastDirAt = now;
    }
    keyPending = true;
    jsmaf.setTimeout(function () {
      keyPending = false;
      try { menu.handleKey(keyCode); } catch (e) { log('menu key failed: ' + e.message); }
    }, 0);
  }
  jsmaf.onKeyDown = onKeyDown;

  // Auto Run: serve.js arms this only on the very first main menu of a session,
  // so returning here from the jailbreak result screen never presses Unlock
  // again. The exploit is heavy and blocks the render thread, so instead of a
  // timer we wait until the menu has actually been on screen for a number of
  // rendered frames; that guarantees the Home screen is visible (and the user
  // can cancel by pressing any button) before the exploit starts.
  if (jsmaf.vueAutoRunPending) {
    jsmaf.vueAutoRunPending = false;
    var autoRunFramesLeft = 30;
    log('Auto Run armed: unlocking once the menu is ready (press any button to cancel).');
    jsmaf.onEnterFrame = function () {
      if (autoRunCancelled) {
        jsmaf.onEnterFrame = null;
        log('Auto Run cancelled by user input.');
        return;
      }
      if (--autoRunFramesLeft > 0) return;
      jsmaf.onEnterFrame = null;
      log('Auto Run: pressing Unlock...');
      startJailbreak();
    };
  }

  log(lang.mainMenuLoaded);
})();
