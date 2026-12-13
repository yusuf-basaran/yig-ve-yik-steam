(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});

  function applyDeadzone(val, dz) {
    var a = Math.abs(val);
    if (a < dz) return 0;
    var sign = val < 0 ? -1 : 1;
    return sign * ((a - dz) / (1 - dz));
  }

  function isBtnDown(gp, idx) {
    var b = gp && gp.buttons && gp.buttons[idx];
    if (!b) return false;
    return !!(b.pressed || (typeof b.value === 'number' && b.value > 0.5));
  }

  function btnValue(gp, idx) {
    var b = gp && gp.buttons && gp.buttons[idx];
    if (!b) return 0;
    if (typeof b.value === 'number') return b.value;
    return b.pressed ? 1 : 0;
  }

  function readActiveGamepad() {
    if (!global.navigator || typeof global.navigator.getGamepads !== 'function') {
      return null;
    }
    try {
      var list = global.navigator.getGamepads();
      if (!list) return null;
      for (var i = 0; i < list.length; i++) {
        var gp = list[i];
        if (gp && gp.connected) return gp;
      }
    } catch (err) {
      return null;
    }
    return null;
  }

  function createGamepadController(handlers) {
    var h = handlers || {};
    var prevConnected = false;
    var prevLabel = '';
    var prevDropDown = false;
    var prevPauseDown = false;
    var prevBackDown = false;

    function notifyConnection(connected, label) {
      if (connected !== prevConnected || (connected && label !== prevLabel)) {
        prevConnected = connected;
        prevLabel = label;
        if (typeof h.onConnectionChange === 'function') {
          h.onConnectionChange(connected, label);
        }
      }
    }

    function poll() {
      var gp = readActiveGamepad();
      if (!gp) {
        prevDropDown = false;
        prevPauseDown = false;
        prevBackDown = false;
        notifyConnection(false, '');
        return {
          connected: false,
          label: '',
          moveAxis: 0,
          rotAxis: 0,
          dropPressed: false,
          pausePressed: false,
          backPressed: false
        };
      }

      var label = String(gp.id || 'Controller').replace(/\s*\(.*?\)\s*/g, ' ').trim();
      notifyConnection(true, label);

      // Horizontal movement: Left Stick X + D-pad Left (14) / Right (15)
      var stickX = gp.axes && gp.axes.length > 0 ? applyDeadzone(gp.axes[0], 0.18) : 0;
      var dpadX = (isBtnDown(gp, 15) ? 1 : 0) - (isBtnDown(gp, 14) ? 1 : 0);
      var moveAxis = Math.abs(dpadX) > 0 ? dpadX : stickX;

      // Rotation: LB (4) / RB (5), LT (6) / RT (7), or Right Stick X (axes[2])
      var lb = isBtnDown(gp, 4) ? 1 : 0;
      var rb = isBtnDown(gp, 5) ? 1 : 0;
      var lt = btnValue(gp, 6);
      var rt = btnValue(gp, 7);
      var trig = (rt > 0.15 ? rt : 0) - (lt > 0.15 ? lt : 0);
      var rStick = gp.axes && gp.axes.length > 2 ? applyDeadzone(gp.axes[2], 0.22) : 0;
      var rotAxis = rb - lb;
      if (rotAxis === 0 && Math.abs(trig) > 0) rotAxis = trig;
      if (rotAxis === 0 && Math.abs(rStick) > 0) rotAxis = rStick;

      // Edge-detected presses: A (0) / X (2) -> Drop, Start (9) -> Pause, B (1) -> Back
      var dropDown = isBtnDown(gp, 0) || isBtnDown(gp, 2);
      var pauseDown = isBtnDown(gp, 9);
      var backDown = isBtnDown(gp, 1);

      var dropPressed = dropDown && !prevDropDown;
      var pausePressed = pauseDown && !prevPauseDown;
      var backPressed = backDown && !prevBackDown;

      prevDropDown = dropDown;
      prevPauseDown = pauseDown;
      prevBackDown = backDown;

      return {
        connected: true,
        label: label,
        moveAxis: moveAxis,
        rotAxis: rotAxis,
        dropPressed: dropPressed,
        pausePressed: pausePressed,
        backPressed: backPressed
      };
    }

    function rumble(durationMs, weakMagnitude, strongMagnitude) {
      var gp = readActiveGamepad();
      if (!gp || !gp.vibrationActuator || typeof gp.vibrationActuator.playEffect !== 'function') {
        return;
      }
      try {
        gp.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: Math.max(40, Math.min(500, durationMs || 120)),
          weakMagnitude: Math.max(0, Math.min(1, weakMagnitude || 0.25)),
          strongMagnitude: Math.max(0, Math.min(1, strongMagnitude || 0.25))
        });
      } catch (err) {
        // Ignore unsupported vibration actuator
      }
    }

    function bindConnectionEvents() {
      if (typeof global.addEventListener !== 'function') return;
      global.addEventListener('gamepadconnected', function (ev) {
        var gp = ev && ev.gamepad;
        var label = gp && gp.id ? String(gp.id).replace(/\s*\(.*?\)\s*/g, ' ').trim() : 'Controller';
        notifyConnection(true, label);
      });
      global.addEventListener('gamepaddisconnected', function () {
        var active = readActiveGamepad();
        if (!active) notifyConnection(false, '');
      });
    }

    bindConnectionEvents();

    return {
      poll: poll,
      rumble: rumble,
      isConnected: function () {
        return !!readActiveGamepad() || prevConnected;
      },
      getLabel: function () {
        return prevLabel;
      }
    };
  }

  YigYik.Gamepad = {
    createGamepadController: createGamepadController
  };
})(window);
