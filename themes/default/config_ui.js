// themes/default/config_ui.js — Settings screen (Auto Run, Auto Close, Multi-Payload).
//
// Opened from the main menu's "Settings" entry. Uses the shared helpers from
// core/ui.js and the global `fs` helper provided by serve.js. The whole config
// document read from disk is kept so saving only ever changes our own keys.
//
// Multi-Payload lets the user pick one of the .bin payloads stored in the
// console's internal /data/plx folder. When Multi-Payload is off, the default
// /data/payload.bin is always used regardless of any saved selection.
//
// The list of available payloads is a cache (config.payload_list) written by
// binloader.js after a successful jailbreak. It is intentionally never scanned
// from here: reading /data/plx needs the userland primitives, and loading
// userland.js from the Settings screen would run the one-shot exploit early
// and break the next jailbreak attempt.

if (typeof lang === 'undefined') {
  include('languages.js');
}

(function () {
  log(lang.loadingConfig);

  var PAYLOAD_DIR = '/data/plx';

  // Full document (config + payloads) is preserved on save so the jailbreak
  // tuning values written by other screens are never dropped.
  var fullConfig = { config: {}, payloads: [] };
  var autoRun = false;
  var autoClose = false;
  var multiPayload = false;
  var selectedPayload = '';
  var payloadList = [];
  var configLoaded = false;

  // Row index of the "Payloads" entry inside settingsOptions/menu.items.
  var PAYLOAD_ROW = 3;

  var settingsOptions = [
    { key: 'auto_run', label: lang.autoRun || 'Auto Run' },
    { key: 'auto_close', label: lang.autoClose || 'Auto Close' },
    { key: 'multi_payload', label: lang.multiPayload || 'Multi-Payload' },
    { key: 'payloads', label: lang.payloads || 'Payloads' }
  ];

  VueUI.initStyles();
  VueUI.clear();
  VueUI.background('menu');
  VueUI.logo(1620, 0, 300, 169);
  VueUI.text(lang.settings || 'Settings', 890, 120, 'title');

  var menu = VueUI.createMenu({
    items: settingsOptions.map(function (option) {
      // The Payloads row shows the current selection and cycles on press.
      if (option.key === 'payloads') return { label: option.label, value: '' };
      return { label: option.label, check: false };
    }),
    centerX: 960,
    topY: 260,
    gap: 120,
    buttonWidth: 560,
    buttonHeight: 80,
    labelAlign: 'left',
    labelY: 28,
    zoom: true,
    onActivate: function (item, index) { activateOption(index); },
    onKey: function (keyCode) {
      if (keyCode === VueUI.backKey()) { goBack(); return true; }
      return false;
    }
  });

  VueUI.text(jsmaf.circleIsAdvanceButton ? 'X to go back' : 'O to go back',
    890, 260 + settingsOptions.length * 120 + 80, 'white');
  VueUI.credit();

  jsmaf.onKeyDown = function (keyCode) { menu.handleKey(keyCode); };

  function currentValue(key) {
    if (key === 'auto_run') return autoRun;
    if (key === 'auto_close') return autoClose;
    return multiPayload;
  }

  function payloadLabel() {
    if (!payloadList.length) return 'none';
    return selectedPayload || payloadList[0];
  }

  function syncItem(index) {
    var option = settingsOptions[index];
    var item = menu.items[index];
    if (!option || !item) return;
    if (option.key === 'payloads') item.value = payloadLabel();
    else item.check = currentValue(option.key);
    menu.refreshValue(index);
  }

  function syncAll() {
    for (var i = 0; i < settingsOptions.length; i++) syncItem(i);
  }

  function activateOption(index) {
    var option = settingsOptions[index];
    if (!option) return;
    if (option.key === 'payloads') { cyclePayload(); return; }
    var value = !currentValue(option.key);
    if (option.key === 'auto_run') autoRun = value;
    else if (option.key === 'auto_close') autoClose = value;
    else multiPayload = value;
    if (typeof CONFIG !== 'undefined' && CONFIG) CONFIG[option.key] = value;
    log(option.key + ' = ' + value);
    syncItem(index);
    saveConfig();
  }

  function cyclePayload() {
    if (!payloadList.length) { log('No payloads found in ' + PAYLOAD_DIR); return; }
    var index = payloadList.indexOf(selectedPayload);
    index = (index + 1) % payloadList.length;
    selectedPayload = payloadList[index];
    log('selected_payload = ' + selectedPayload);
    syncItem(PAYLOAD_ROW);
    saveConfig();
  }

  function saveConfig() {
    if (!configLoaded) {
      log('Settings not loaded yet, skipping save');
      return;
    }
    fullConfig.config = fullConfig.config || {};
    fullConfig.config.auto_run = autoRun;
    fullConfig.config.auto_close = autoClose;
    fullConfig.config.multi_payload = multiPayload;
    fullConfig.config.selected_payload = selectedPayload;
    fs.write('config.json', JSON.stringify(fullConfig, null, 2), function (err) {
      if (err) log('ERROR: Failed to save settings: ' + err.message);
      else log('Settings saved successfully');
    });
  }

  // List the payloads from the cached names written by binloader.js. Falls back
  // to an empty list ("none") until a jailbreak has populated the cache.
  function cachedPayloads(doc) {
    var cached = doc && doc.config ? doc.config.payload_list : null;
    if (!Array.isArray(cached)) return [];
    var list = [];
    for (var i = 0; i < cached.length; i++) {
      if (typeof cached[i] === 'string' && cached[i]) list.push(cached[i]);
    }
    return list;
  }

  function loadConfig() {
    fs.read('config.json', function (err, data) {
      if (err) {
        log('ERROR: Failed to read config: ' + err.message);
      } else {
        try {
          var parsed = JSON.parse(data || '{}');
          fullConfig = (parsed && typeof parsed === 'object') ? parsed : {};
          fullConfig.config = fullConfig.config || {};
          if (!Array.isArray(fullConfig.payloads)) fullConfig.payloads = [];
          autoRun = fullConfig.config.auto_run === true;
          autoClose = fullConfig.config.auto_close === true;
          multiPayload = fullConfig.config.multi_payload === true;
          selectedPayload = typeof fullConfig.config.selected_payload === 'string'
            ? fullConfig.config.selected_payload : '';
          log('Config loaded successfully');
        } catch (e) {
          log('ERROR: Failed to parse config: ' + e.message);
        }
      }
      // The list is read from the cache only; it is never scanned from here
      // (see the file header). binloader.js refreshes the cache after a
      // successful jailbreak.
      payloadList = cachedPayloads(fullConfig);
      // Only auto-pick the first payload when a list is available; otherwise
      // keep any previously saved selection untouched.
      if (payloadList.length && payloadList.indexOf(selectedPayload) < 0) {
        selectedPayload = payloadList[0];
      }
      syncAll();
      configLoaded = true;
    });
  }

  function goBack() {
    log('Returning to the main menu...');
    var theme = (typeof CONFIG !== 'undefined' && CONFIG.theme) ? CONFIG.theme : 'default';
    jsmaf.setTimeout(function () {
      try { include('themes/' + theme + '/main.js'); }
      catch (e) { include('themes/default/main.js'); }
    }, 100);
  }

  loadConfig();
  log(lang.configLoaded);
})();
