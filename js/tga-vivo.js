(function () {
  // The Game Awards 2026: jueves 10 de diciembre, 20:00 de Paraguay (UTC-3).
  // Preshow a las 20:00 y videoreacción (React) de Luchitosama a las 21:00.
  var TARGET = new Date('2026-12-10T20:00:00-03:00').getTime();
  var LIVE_HOURS = 6; // ventana en la que el directo sigue disponible
  var LIVE_END = TARGET + LIVE_HOURS * 3600000;

  var CHANNEL = 'UCmQUH5OWoIttDhgESQndGrQ'; // Luchitosama
  var CHANNEL_URL = 'https://www.youtube.com/@Luchitosama4';
  var LIVE_SRC = 'https://www.youtube.com/embed/live_stream?channel=' + CHANNEL + '&rel=0&enablejsapi=1';

  var elDays = document.getElementById('tgaDays');
  var elHours = document.getElementById('tgaHours');
  var elMins = document.getElementById('tgaMins');
  var elSecs = document.getElementById('tgaSecs');
  var elCountdown = document.getElementById('tgaCountdown');
  var elHeading = document.getElementById('tgaHeading');
  var elNext = document.getElementById('tgaNext');
  var elBadge = document.getElementById('tgaBadge');
  var elBadgeText = document.getElementById('tgaBadgeText');
  var elCover = document.getElementById('tgaCover');
  var elCoverKicker = document.getElementById('tgaCoverKicker');
  var elCoverTime = document.getElementById('tgaCoverTime');
  var elCoverNote = document.getElementById('tgaCoverNote');
  var elFrame = document.getElementById('tgaFrame');

  // Vista previa: ?tga=1 fuerza el directo · ?tga=fin muestra el cierre
  var demo = new URLSearchParams(window.location.search).get('tga');

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function paintCountdown(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    elDays.textContent = pad(Math.floor(total / 86400));
    elHours.textContent = pad(Math.floor((total % 86400) / 3600));
    elMins.textContent = pad(Math.floor((total % 3600) / 60));
    elSecs.textContent = pad(total % 60);
  }

  function setBadge(text, live) {
    elBadgeText.textContent = text;
    elBadge.classList.toggle('is-now', !!live);
  }

  function startLive() {
    if (elFrame.getAttribute('src') !== LIVE_SRC) elFrame.setAttribute('src', LIVE_SRC);
    elCover.hidden = true;
  }

  function render() {
    var now = Date.now();
    var remain = TARGET - now;
    var finished = demo === 'fin' || now > LIVE_END;

    if (demo === '1') remain = 0;

    if (!finished && remain > 0) {
      // Cuenta regresiva
      paintCountdown(remain);
      elCountdown.hidden = false;
      elHeading.hidden = false;
      elHeading.textContent = 'Faltan';
      var d = Math.ceil(remain / 86400000);
      setBadge(d <= 1 ? 'Mañana' : 'En ' + d + ' días', false);
      elNext.innerHTML = 'Preshow <strong>20:00</strong> · React <strong>21:00</strong> (hora de Paraguay)';
      elCover.hidden = false;
      elCoverKicker.textContent = 'Videoreacción';
      elCoverTime.textContent = 'Jueves 10 · Preshow 20:00';
      elCoverNote.textContent = 'La señal aparece acá cuando arranque el directo';
      return;
    }

    if (!finished) {
      // Directo en curso
      elCountdown.hidden = true;
      elHeading.hidden = false;
      elHeading.textContent = 'En vivo ahora';
      setBadge('En vivo', true);
      elNext.innerHTML = 'React en vivo de The Game Awards 2026 con <strong>Luchitosama</strong>' + (now < TARGET + 3600000 ? ' · arranca a las <strong>21:00</strong>' : '');
      startLive();
      return;
    }

    // Transmisión terminada
    elCountdown.hidden = true;
    elHeading.hidden = false;
    elHeading.textContent = 'Transmisión finalizada';
    setBadge('Finalizado', false);
    elNext.innerHTML = 'Gracias por acompañarnos · <a href="' + CHANNEL_URL + '" target="_blank" rel="noopener" style="color:#e9eff8">Ver el canal de Luchitosama</a>';
    elCover.hidden = false;
    elCoverKicker.textContent = 'The Game Awards 2026';
    elCoverTime.textContent = 'Gracias por acompañarnos';
    elCoverNote.textContent = 'La videoreacción ya terminó';
    if (elFrame.getAttribute('src') === LIVE_SRC) elFrame.removeAttribute('src');
  }

  render();
  setInterval(render, 1000);
})();
