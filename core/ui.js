// core/ui.js — Shared UI helpers for every screen (main menu, config, payloads).
//
// Loaded with include('core/ui.js'); every helper is exposed on the global
// `VueUI`. The goal is a single source of truth for:
//   * Style registration and screen clearing
//   * Solid-colour backgrounds
//   * Reusable vertical menus and button grids (highlight + zoom + disabled)
//
// Solid backgrounds are shipped as tiny PNG files stretched full-screen,
// because the jsmaf renderer has no native solid-rectangle primitive. To change
// a colour, replace the file in img/solid/ (or edit the SOLID map below).

var VueUI = (function () {
  "use strict";

  // Solid colour -> PNG asset (stretched to fill the whole screen).
  var SOLID = {
    menu:    'file:///../download0/img/solid/menu.png',     // dark blue  #0B1E3A
    success: 'file:///../download0/img/solid/success.png',  // dark blue  #0B1E3A
    fail:    'file:///../download0/img/solid/fail.png'      // dark red   #7A0F0F
  };

  // Firmware assets (live outside /download0).
  var ASSET = {
    button:   'file:///assets/img/button_over_9.png',
    marker:   'file:///assets/img/ad_pod_marker.png',
    checkOn:  'file:///assets/img/check_small_on.png',
    checkOff: 'file:///assets/img/check_small_off.png',
    logo:     'file:///../download0/img/logo.png'
  };

  var SCREEN_W = 1920;
  var SCREEN_H = 1080;
  var HIGHLIGHT = 'rgb(100,180,255)';

  // Named styles are registered once and pinned for the life of the app. jsmaf
  // can drop its style registry while a heavy bundle is parsed (Unlock / Self
  // Check & Repair); when that happens every Text loses its named colour and
  // falls back to the renderer default (black). Pinning the Style instances here
  // keeps them from being collected, and registering is idempotent so repeated
  // calls from different screens never throw on a duplicate name.
  var styles = {};
  var pinnedStyles = [];
  function defineStyle(name, color, size) {
    if (styles[name]) return styles[name];
    try {
      var s = new Style({ name: name, color: color, size: size });
      pinnedStyles.push(s);
      styles[name] = s;
    } catch (e) {
      // Already registered in this boot -- the existing one is used.
    }
    return styles[name];
  }
  function initStyles() {
    defineStyle('white', 'white', 24);
    defineStyle('title', 'white', 32);
    // Larger styles used by the jailbreak result screen.
    defineStyle('result', 'white', 56);
    defineStyle('resultSub', 'white', 36);
  }

  function clear() { jsmaf.root.children.length = 0; }

  function push(node) { jsmaf.root.children.push(node); return node; }

  function image(url, x, y, width, height) {
    return push(new Image({ url: url, x: x, y: y, width: width, height: height }));
  }

  // Create (but do not display) a full-screen solid background.
  function solidImage(key) {
    return new Image({
      url: SOLID[key] || SOLID.menu,
      x: 0, y: 0, width: SCREEN_W, height: SCREEN_H
    });
  }

  function background(key) { return push(solidImage(key)); }

  function text(str, x, y, styleName) {
    var t = new jsmaf.Text();
    t.text = str || '';
    t.x = x;
    t.y = y;
    t.style = styleName || 'white';
    return push(t);
  }

  function logo(x, y, width, height) { return image(ASSET.logo, x, y, width, height); }

  // Authors of the original work, listed on the right of every screen.
  var CREDITS = [
    'ufm42', 'c0w-ar', 'earthoinon', 'HelloYunho', 'Gezine',
    'D-Link Turtle', 'Dr.Yenyen', 'Thefl0w', 'abc'
  ];
  var CREDITS_X = 1680;
  var CREDITS_Y = 560;
  var CREDITS_STEP = 38;

  // jsmaf centres text with a per-character advance of size/4, so a size-24
  // line is offset by 6px per character.
  function centeredX(str) { return 960 - str.length * 6; }

  function creditAuthors() {
    text('Credits:', CREDITS_X, CREDITS_Y, 'title');
    for (var i = 0; i < CREDITS.length; i++) {
      text(CREDITS[i], CREDITS_X, CREDITS_Y + 60 + i * CREDITS_STEP, 'white');
    }
  }

  function credit() {
    var patched = 'Patched by XxXJoker13XxX';
    var mod = 'Mod by truecarbide';
    text(patched, centeredX(patched), 1026, 'white');
    text(mod, centeredX(mod), 1052, 'white');
    creditAuthors();
  }

  // Controller mapping. Confirm/back swap with jsmaf.circleIsAdvanceButton.
  function confirmKey() { return jsmaf.circleIsAdvanceButton ? 13 : 14; }
  function backKey() { return jsmaf.circleIsAdvanceButton ? 14 : 13; }

  // 5/6 = next, 4/7 = previous (matches the original behaviour).
  function isNavNext(keyCode) { return keyCode === 5 || keyCode === 6; }
  function isNavPrev(keyCode) { return keyCode === 4 || keyCode === 7; }

  // ---------------------------------------------------------------------------
  // Zoom animation. Scales a group of nodes around its visual centre.
  // ---------------------------------------------------------------------------
  function easeInOut(t) { return (1 - Math.cos(t * Math.PI)) / 2; }

  function applyScale(group, scale) {
    var dx = group.w * (scale - 1) / 2;
    var dy = group.h * (scale - 1) / 2;
    for (var i = 0; i < group.nodes.length; i++) {
      var n = group.nodes[i];
      n.scaleX = scale;
      n.scaleY = scale;
      n.x = n._ox - dx;
      n.y = n._oy - dy;
    }
  }

  function resetScale(group) {
    for (var i = 0; i < group.nodes.length; i++) {
      var n = group.nodes[i];
      n.scaleX = 1;
      n.scaleY = 1;
      n.x = n._ox;
      n.y = n._oy;
    }
  }

  function zoomTo(group, target, duration) {
    if (group._timer) { jsmaf.clearInterval(group._timer); group._timer = null; }
    var from = group._scale;
    if (from === target) return;
    var elapsed = 0;
    var step = 16;
    group._timer = jsmaf.setInterval(function () {
      elapsed += step;
      var k = Math.min(elapsed / duration, 1);
      var scale = from + (target - from) * easeInOut(k);
      group._scale = scale;
      applyScale(group, scale);
      if (k >= 1) {
        jsmaf.clearInterval(group._timer);
        group._timer = null;
        group._scale = target;
        applyScale(group, target);
      }
    }, step);
  }

  function finalizeGroup(group) {
    for (var i = 0; i < group.nodes.length; i++) {
      group.nodes[i]._ox = group.nodes[i].x;
      group.nodes[i]._oy = group.nodes[i].y;
    }
    group._scale = 1;
    group._timer = null;
  }

  // ---------------------------------------------------------------------------
  // Vertical menu (main menu, config screen).
  //
  // cfg:
  //   items:  [{ label|labelImage, value|valueImage, check, disabled, action }]
  //   buttonX | centerX, topY, gap, buttonWidth, buttonHeight
  //   labelAlign ('center'|'left'), labelPad, labelY
  //   valueX, checkX, checkY, checkSize, zoom
  //   onActivate(item, index), onKey(keyCode) -> handled?
  // ---------------------------------------------------------------------------
  function createMenu(cfg) {
    var items = cfg.items || [];
    var bw = cfg.buttonWidth;
    var bh = cfg.buttonHeight;
    var bx = (cfg.buttonX !== undefined) ? cfg.buttonX : cfg.centerX - bw / 2;
    var topY = cfg.topY;
    var gap = cfg.gap;
    var labelY = (cfg.labelY !== undefined) ? cfg.labelY : 25;
    var labelPad = (cfg.labelPad !== undefined) ? cfg.labelPad : 30;
    var labelAlign = cfg.labelAlign || 'center';
    var valueX = (cfg.valueX !== undefined) ? cfg.valueX : 250;
    var checkX = (cfg.checkX !== undefined) ? cfg.checkX : 320;
    var checkY = (cfg.checkY !== undefined) ? cfg.checkY : 20;
    var checkSize = cfg.checkSize || 40;
    var zoom = !!cfg.zoom;
    var groups = [];
    var selected = 0;
    var raised = -1;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var y = topY + i * gap;
      var button = image(ASSET.button, bx, y, bw, bh);
      var label;
      if (it.labelImage) {
        label = image(it.labelImage, bx + labelPad, y + (it.labelImageY || 15),
          it.labelImageW || 200, it.labelImageH || 50);
      } else {
        label = text(it.label, 0, y + labelY, 'white');
        label.x = labelAlign === 'left'
          ? bx + labelPad
          : bx + bw / 2 - (it.label ? it.label.length : 0) * 6;
      }
      var group = { w: bw, h: bh, button: button, label: label, item: it, nodes: [button, label] };

      if (it.check !== undefined) {
        group.check = image(it.check ? ASSET.checkOn : ASSET.checkOff,
          bx + checkX, y + checkY, checkSize, checkSize);
        group.nodes.push(group.check);
      } else if (it.valueImage) {
        group.value = image(it.valueImage, bx + valueX, y + (it.valueImageY || 15),
          it.valueImageW || 150, it.valueImageH || 50);
        group.nodes.push(group.value);
      } else if (it.value !== undefined) {
        group.value = text(it.value, bx + valueX, y + labelY, 'white');
        group.nodes.push(group.value);
      }

      group.marker = image(ASSET.marker, bx + bw - 38, y + 30, 12, 12);
      group.marker.visible = false;
      group.nodes.push(group.marker);

      finalizeGroup(group);
      groups.push(group);
    }

    function isDisabled(index) { return !!(items[index] && items[index].disabled); }

    function firstEnabled(from, dir) {
      var n = items.length;
      for (var k = 0; k < n; k++) {
        var idx = ((from + dir * k) % n + n) % n;
        if (!isDisabled(idx)) return idx;
      }
      return -1;
    }

    function paint() {
      for (var j = 0; j < groups.length; j++) {
        var g = groups[j];
        var dis = isDisabled(j);
        var sel = j === selected;
        g.button.alpha = dis ? 0.35 : (sel ? 1 : 0.75);
        g.button.borderColor = (sel && !dis) ? HIGHLIGHT : 'transparent';
        g.button.borderWidth = (sel && !dis) ? 3 : 0;
        g.label.alpha = dis ? 0.4 : 1;
        if (g.value) g.value.alpha = dis ? 0.35 : 1;
        if (g.check) g.check.alpha = dis ? 0.35 : 1;
        g.marker.visible = sel && !dis;
      }
    }

    function setRaised(index) {
      if (raised >= 0 && raised < groups.length && raised !== index && zoom) {
        zoomTo(groups[raised], 1.0, 175);
      }
      raised = index;
      if (zoom && index >= 0 && index < groups.length) zoomTo(groups[index], 1.1, 175);
    }

    function move(dir) {
      var next = firstEnabled(selected + dir, dir);
      if (next >= 0 && next !== selected) {
        selected = next;
        setRaised(selected);
        paint();
      }
    }

    function activate() {
      var it = items[selected];
      if (!it || it.disabled) return;
      if (typeof cfg.onActivate === 'function') cfg.onActivate(it, selected);
    }

    function handleKey(keyCode) {
      if (isNavNext(keyCode)) { move(1); return true; }
      if (isNavPrev(keyCode)) { move(-1); return true; }
      if (keyCode === confirmKey()) { activate(); return true; }
      if (typeof cfg.onKey === 'function' && cfg.onKey(keyCode)) return true;
      return false;
    }

    function setItemDisabled(index, disabled) {
      if (!items[index]) return;
      items[index].disabled = !!disabled;
      if (isDisabled(selected)) {
        var next = firstEnabled(selected, 1);
        if (next >= 0) { selected = next; setRaised(selected); }
      }
      paint();
    }

    // Update the value shown for an item (toggle check / cycle text / image).
    function refreshValue(index) {
      var g = groups[index];
      var it = items[index];
      if (!g || !it) return;
      if (g.check) g.check.url = it.check ? ASSET.checkOn : ASSET.checkOff;
      else if (g.value) {
        if (it.valueImage) g.value.url = it.valueImage;
        else g.value.text = it.value;
      }
    }

    // Start on the first enabled item (e.g. when Unlock is disabled).
    if (isDisabled(selected)) {
      var firstSel = firstEnabled(selected, 1);
      if (firstSel >= 0) selected = firstSel;
    }
    paint();
    if (zoom) setRaised(selected);
    return {
      items: items,
      groups: groups,
      getSelected: function () { return selected; },
      setItemDisabled: setItemDisabled,
      refresh: paint,
      refreshValue: refreshValue,
      handleKey: handleKey,
      activate: activate
    };
  }

  // ---------------------------------------------------------------------------
  // Button grid (payload menu). Navigation matches the original layout:
  // 6 down, 4 up, 5 right-within-row, 7 left-within-row.
  //
  // cfg:
  //   items: [{ label, action }]
  //   startX, startY, cols, xSpacing, ySpacing, buttonWidth, buttonHeight
  //   labelPad, labelY, zoom, onActivate(item, index), onKey(keyCode) -> handled?
  // ---------------------------------------------------------------------------
  function createGrid(cfg) {
    var items = cfg.items || [];
    var cols = cfg.cols || 1;
    var bw = cfg.buttonWidth;
    var bh = cfg.buttonHeight;
    var sx = cfg.startX;
    var sy = cfg.startY;
    var dx = cfg.xSpacing;
    var dy = cfg.ySpacing;
    var labelPad = (cfg.labelPad !== undefined) ? cfg.labelPad : 20;
    var labelY = (cfg.labelY !== undefined) ? cfg.labelY : 30;
    var zoom = !!cfg.zoom;
    var groups = [];
    var selected = 0;
    var raised = -1;

    for (var i = 0; i < items.length; i++) {
      var row = Math.floor(i / cols);
      var col = i % cols;
      var x = sx + col * dx;
      var y = sy + row * dy;
      var button = image(ASSET.button, x, y, bw, bh);
      var label = text(items[i].label || '', x + labelPad, y + labelY, 'white');
      var marker = image(ASSET.marker, x + bw - 50, y + 35, 12, 12);
      marker.visible = false;
      var group = { w: bw, h: bh, button: button, label: label, marker: marker, item: items[i], nodes: [button, label, marker] };
      finalizeGroup(group);
      groups.push(group);
    }

    function paint() {
      for (var j = 0; j < groups.length; j++) {
        var g = groups[j];
        var sel = j === selected;
        g.button.alpha = sel ? 1 : 0.75;
        g.button.borderColor = sel ? HIGHLIGHT : 'transparent';
        g.button.borderWidth = sel ? 3 : 0;
        g.marker.visible = sel;
      }
    }

    function setRaised(index) {
      if (raised >= 0 && raised < groups.length && raised !== index && zoom) {
        zoomTo(groups[raised], 1.0, 175);
      }
      raised = index;
      if (zoom && index >= 0 && index < groups.length) zoomTo(groups[index], 1.1, 175);
    }

    function move(index) {
      if (index < 0 || index >= groups.length) return;
      selected = index;
      setRaised(selected);
      paint();
    }

    function handleKey(keyCode) {
      // Custom keys (e.g. Back) are handled even when the grid is empty.
      if (typeof cfg.onKey === 'function' && cfg.onKey(keyCode)) return true;
      if (!groups.length) return false;
      if (keyCode === 6) { move(selected + cols < items.length ? selected + cols : selected); return true; }
      if (keyCode === 4) { move(selected - cols >= 0 ? selected - cols : selected); return true; }
      if (keyCode === 5) {
        var row = Math.floor(selected / cols);
        var next = selected + 1;
        if (next < items.length && Math.floor(next / cols) === row) move(next);
        return true;
      }
      if (keyCode === 7) { if (selected % cols > 0) move(selected - 1); return true; }
      if (keyCode === confirmKey()) {
        if (typeof cfg.onActivate === 'function') cfg.onActivate(items[selected], selected);
        return true;
      }
      return false;
    }

    paint();
    if (zoom) setRaised(selected);
    return {
      items: items,
      groups: groups,
      getSelected: function () { return selected; },
      refresh: paint,
      handleKey: handleKey
    };
  }

  return {
    _styles: styles,
    SOLID: SOLID,
    ASSET: ASSET,
    SCREEN_W: SCREEN_W,
    SCREEN_H: SCREEN_H,
    initStyles: initStyles,
    clear: clear,
    push: push,
    image: image,
    solidImage: solidImage,
    background: background,
    text: text,
    logo: logo,
    credit: credit,
    confirmKey: confirmKey,
    backKey: backKey,
    isNavNext: isNavNext,
    isNavPrev: isNavPrev,
    createMenu: createMenu,
    createGrid: createGrid
  };
})();
