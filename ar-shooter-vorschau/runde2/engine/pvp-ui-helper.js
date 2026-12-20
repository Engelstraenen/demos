// Shared DOM binder for tracked nearby players, hitmarkers, killfeed & drone spectate HUD
export function bindPvPUI(game, els) {
  const {
    playersLayer,
    hitVignette,
    hitmarker,
    killfeed,
    toast,
    ammoVal,
    hpVal,
    scoreVal,
    grenBadge,
    droneOverlay,
    droneTargetLabel,
    videoEl,
    camFallbackBg,
    camBadges = [],
    droneStyle = 'tactical'
  } = els;

  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  function addKillfeed(text) {
    if (!killfeed) return;
    const item = document.createElement('div');
    item.className = 'kf-item';
    item.textContent = text;
    killfeed.prepend(item);
    while (killfeed.children.length > 3) killfeed.lastChild.remove();
    setTimeout(() => item.remove(), 4500);
  }

  // Tracked players DOM cache
  const nodeMap = new Map();
  let decoyEl = null;
  let pingEl = null;

  function renderPlayers(players, extras) {
    if (!playersLayer) return;
    for (const p of players) {
      let el = nodeMap.get(p.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'ar-player';
        el.dataset.playerId = p.id;
        el.innerHTML =
          '<div class="ar-player-header">' +
            '<div class="ar-player-tag"><span class="ar-player-dot"></span><span class="p-name"></span> · <span class="p-dist"></span></div>' +
            '<div class="ar-player-hp"><div class="ar-player-hp-fill"></div></div>' +
          '</div>' +
          '<div class="ar-player-box">' +
            '<span class="ar-bracket tl"></span><span class="ar-bracket tr"></span>' +
            '<span class="ar-bracket bl"></span><span class="ar-bracket br"></span>' +
          '</div>';
        el.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          game.fireWeapon(p.id);
        });
        playersLayer.appendChild(el);
        nodeMap.set(p.id, el);
      }
      el.style.left = (p.x * 100).toFixed(2) + '%';
      el.style.top = (p.y * 100).toFixed(2) + '%';
      if (p.boxW) el.style.width = p.boxW + 'px';
      if (p.boxH) el.style.height = p.boxH + 'px';
      const hdr = el.querySelector('.ar-player-header');
      if (hdr && (p.labelOffsetX || p.labelOffsetY)) {
        hdr.style.transform = 'translateX(calc(-50% + ' + (p.labelOffsetX || 0) + 'px)) translateY(' + (p.labelOffsetY || 0) + 'px)';
      }
      el.classList.toggle('dead', !p.alive);
      el.classList.toggle('hit', p.hitFlash > 0);
      el.querySelector('.p-name').textContent = p.name;
      el.querySelector('.p-dist').textContent = p.alive ? p.dist.toFixed(1) + ' m' : 'AUS';
      el.querySelector('.ar-player-hp-fill').style.width = Math.max(0, (p.hp / p.maxHp) * 100) + '%';
    }

    // Decoy marker
    if (extras && extras.decoy) {
      if (!decoyEl) {
        decoyEl = document.createElement('div');
        decoyEl.className = 'ar-decoy';
        decoyEl.textContent = 'KÖDER · EUGEN';
        playersLayer.appendChild(decoyEl);
      }
      decoyEl.style.left = (extras.decoy.x * 100).toFixed(1) + '%';
      decoyEl.style.top = (extras.decoy.y * 100).toFixed(1) + '%';
    } else if (decoyEl) {
      decoyEl.remove();
      decoyEl = null;
    }

    // Squad Ping marker
    if (extras && extras.ping) {
      if (!pingEl) {
        pingEl = document.createElement('div');
        pingEl.className = 'ar-ping';
        playersLayer.appendChild(pingEl);
      }
      pingEl.textContent = 'PING · ' + extras.ping.name + ' (' + extras.ping.dist + ' m)';
      pingEl.style.left = (extras.ping.x * 100).toFixed(1) + '%';
      pingEl.style.top = (extras.ping.y * 100).toFixed(1) + '%';
    } else if (pingEl) {
      pingEl.remove();
      pingEl = null;
    }
  }

  return {
    onCameraStatus(active, msg) {
      if (camFallbackBg) camFallbackBg.classList.toggle('visible', !active);
      camBadges.forEach(b => {
        if (!b) return;
        b.classList.toggle('fallback', !active);
        const lbl = b.querySelector('.cam-label');
        if (lbl) lbl.textContent = active ? 'LIVE-KAMERA AKTIV' : 'KAMERA-FALLBACK';
      });
      if (!active) showToast('KAMERA-FALLBACK: ' + msg);
    },
    onAmmoChange(cur, max, reloading) {
      if (!ammoVal) return;
      ammoVal.textContent = reloading ? 'LADEN' : (String(cur).padStart(2, '0') + '/' + String(max).padStart(2, '0'));
    },
    onHealthChange(hp) {
      if (hpVal) hpVal.textContent = hp + ' HP';
    },
    onScoreChange(kills, deaths) {
      if (scoreVal) scoreVal.textContent = kills + ' : ' + deaths;
    },
    onGrenadeCount(n) {
      if (grenBadge) grenBadge.textContent = String(n);
    },
    onPlayersUpdate: renderPlayers,
    onHitFeedback({ player, damage, headshot, eliminated, weaponName }) {
      if (hitmarker) {
        hitmarker.classList.add('show');
        setTimeout(() => hitmarker.classList.remove('show'), 140);
      }
      if (eliminated) {
        addKillfeed('Eugen [' + weaponName + '] → ' + player.name);
        showToast(player.name + ' AUSGESCHALTET (+1)');
      } else {
        showToast((headshot ? 'KOPFTREFFER ' : 'TREFFER ') + player.name + ' (-' + damage + ')');
      }
    },
    onIncomingHit({ blocked, reflected, from }) {
      if (hitVignette) {
        hitVignette.classList.toggle('blocked', blocked);
        hitVignette.style.opacity = '1';
        setTimeout(() => { hitVignette.style.opacity = '0'; }, 260);
      }
      if (blocked) {
        showToast(reflected ? 'SCHUSS VON ' + from + ' REFLEKTIERT!' : 'SCHUSS VON ' + from + ' ABGEWEHRT');
      } else {
        showToast('GETROFFEN VON ' + from + '!');
      }
    },
    onDroneStateChange(active, targetName) {
      document.body.classList.toggle('drone-mode', active);
      if (droneOverlay) droneOverlay.classList.toggle('active', active);
      if (droneTargetLabel) droneTargetLabel.textContent = 'SPECTATE: ' + targetName.toUpperCase();
      if (videoEl) {
        videoEl.classList.remove('drone-tactical', 'drone-thermal');
        if (active) videoEl.classList.add(droneStyle === 'thermal' ? 'drone-thermal' : 'drone-tactical');
      }
    },
    onStatusToast: showToast
  };
}
