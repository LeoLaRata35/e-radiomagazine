  (function () {
    // Horarios de Paraguay (UTC-3, sin cambio de horario).
    var SCHEDULE = {
      1: [
        ['10:00', 'Apertura'],
        ['11:00', 'Proyección de película · Ponyo'],
        ['13:00', 'Taller de dibujo con Gamma Studio'],
        ['14:00', 'Karaoke'],
        ['14:30', 'Coreografía libre'],
        ['15:00', 'Actividades varias en el escenario'],
        ['16:00', 'Competencia de doblaje en vivo', 'Inscripciones abiertas en el día y por DM'],
        ['17:30', 'Artista en escenario · Airi Ivy'],
        ['18:00', 'Concierto · Los Tragaluces'],
        ['18:30', 'Artista en escenario · Javier Cristaldo'],
        ['19:00', 'Concierto · Vereth & Deathox'],
        ['19:30', 'Desfile de cosplay'],
        ['20:00', 'Concierto · Rock N\' Bolas']
      ],
      2: [
        ['10:00', 'Apertura'],
        ['11:00', 'Exhibición de karate'],
        ['12:00', 'Proyección de película'],
        ['13:00', 'Taller de dibujo con Gamma Studio'],
        ['14:00', 'Karaoke'],
        ['14:30', 'Inicio montaje de cosplay'],
        ['15:00', 'Taiko Gloria'],
        ['15:30', 'Desfile cosplay'],
        ['16:00', 'Cosplay Chibi'],
        ['16:30', 'Torneo Cosplay Paraguay'],
        ['18:30', 'Concierto · Calil – Philotes'],
        ['19:15', 'Concierto · Never On Time'],
        ['19:45', 'Premiaciones'],
        ['20:00', 'Desfile final & anuncios']
      ]
    };
    var DAY_NAME = { 1: 'Sábado 5 de diciembre', 2: 'Domingo 6 de diciembre' };
    var LAST_MINUTES = 60; // duración estimada de la última actividad

    var elDay = document.getElementById('expoDay');
    var elDate = document.getElementById('expoDate');
    var elTime = document.getElementById('expoNowTime');
    var elName = document.getElementById('expoNowName');
    var elNote = document.getElementById('expoNowNote');
    var elNext = document.getElementById('expoNext');

    function toMin(hhmm) {
      var p = hhmm.split(':');
      return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
    }
    function fmt(mins) {
      mins = ((mins % 1440) + 1440) % 1440;
      var h = Math.floor(mins / 60), m = mins % 60;
      return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
    }

    // Hora actual en Paraguay, desfasada a UTC para leerla con getUTC*.
    function pyNow() {
      return new Date(Date.now() - 3 * 3600000);
    }

    // Vista previa: ?dia=1&hora=15:10
    var params = new URLSearchParams(window.location.search);
    var demoDay = parseInt(params.get('dia'), 10);
    var demoTime = params.get('hora');
    var demoMin = demoTime && /^\d{1,2}:\d{2}$/.test(demoTime) ? toMin(demoTime) : null;

    function current() {
      var day, mins;
      if (demoDay === 1 || demoDay === 2) {
        day = demoDay;
        mins = demoMin !== null ? demoMin : 10 * 60;
      } else {
        var now = pyNow();
        mins = now.getUTCHours() * 60 + now.getUTCMinutes();
        var month = now.getUTCMonth() + 1, date = now.getUTCDate();
        // Sábado 5 = día 1, Domingo 6 = día 2
        if (month === 12 && date === 5) day = 1;
        else if (month === 12 && date === 6) day = 2;
        else if (month === 12 && date < 5) day = 1;
        else day = 2;
        // Si ya pasó las 21:00 del día 1 (sábado 5), mostramos la despedida del día 1
        if (day === 1 && mins >= 21 * 60) {
          day = 1;
          mins = 24 * 60; // Fin del día 1
        }
      }
      return { day: day, mins: mins };
    }

    function render() {
      var ctx = current();
      var items = SCHEDULE[ctx.day];
      var cur = null, next = null, i;

      for (i = 0; i < items.length; i++) {
        if (ctx.mins >= toMin(items[i][0])) cur = items[i];
        else { next = items[i]; break; }
      }

      // Pasada la última actividad del día, la jornada termina.
      if (cur && !next && ctx.mins >= toMin(cur[0]) + LAST_MINUTES) cur = null;

      elDay.textContent = 'DÍA ' + ctx.day;
      elDate.textContent = DAY_NAME[ctx.day];

      if (cur) {
        var end = next ? toMin(next[0]) : toMin(cur[0]) + LAST_MINUTES;
        elTime.textContent = fmt(toMin(cur[0])) + ' – ' + fmt(end);
        elName.textContent = cur[1];
        if (cur[2]) { elNote.textContent = cur[2]; elNote.hidden = false; }
        else { elNote.hidden = true; }
        elNext.innerHTML = next
          ? 'Próximo: <strong>' + next[0] + '</strong> · ' + next[1]
          : 'Última actividad del día';
      } else {
        elTime.textContent = next ? 'Comienza ' + next[0] : 'Jornada finalizada';
        elName.textContent = next ? 'Aún no comienza' : 'Jornada finalizada';
        elNote.hidden = true;
        // Cuando termina la jornada, mostramos la despedida.
        if (!cur) {
          elDay.hidden = true;
          elDate.hidden = true;
          elTime.hidden = true;
          elName.hidden = true;
        }
        elNext.innerHTML = '<img class="expo-live__despedida" src="/assets/Despedida.webp?v=20261206" alt="Despedida" width="500" height="281"><p class="expo-live__despedida-text">EVENTO FINALIZADO</p><p class="expo-live__despedida-text2">GRACIAS POR ASISTIR</p>';
      }
    }

    function addFinalMessage() {
      var el = document.getElementById('expoNext');
      if (el && el.innerHTML && !el.innerHTML.includes('Nos vemos')) {
        el.innerHTML += '<small>Nos vemos en la próxima Expo Anime</small>';
      }
    }
    render();
    setInterval(render, 15000);
    setTimeout(addFinalMessage, 30000);

    /* ---------- Transmisión en vivo de YouTube ---------- */
    // Canal que transmite la cobertura (mismo de la última Expo Anime).
    var STREAM_CHANNEL = 'UCmQUH5OWoIttDhgESQndGrQ';
    // La señal arranca el domingo 6/12 a las 16:00 (Paraguay, UTC-3).
    var STREAM_START = new Date('2026-12-06T16:00:00-03:00').getTime();
    // Antes de la hora se asoma al canal por si arrancan antes (6 h de margen).
    var WARMUP = 6 * 3600000;

    var frame = document.getElementById('ytFrame');
    var cover = document.getElementById('streamCover');
    var badge = document.getElementById('streamBadge');
    var badgeText = document.getElementById('streamBadgeText');
    var PREVIEW_SRC = frame.getAttribute('src');
    // El embed "live_stream" muestra sola la transmisión activa del canal.
    var LIVE_SRC = 'https://www.youtube.com/embed/live_stream?channel=' + STREAM_CHANNEL + '&rel=0&enablejsapi=1';

    var forcedNow = params.get('ahora') === '1'; // vista previa: ?ahora=1
    var streamLive = forcedNow;
    var player = null;

    function paintStream() {
      badge.classList.toggle('is-now', streamLive);
      badgeText.textContent = streamLive ? 'Ahora' : 'Mañana';
      cover.hidden = streamLive;
    }

    // Cambia el reproductor por el del canal cuando se acerca la hora.
    function openStreamWindow() {
      if (Date.now() < STREAM_START - WARMUP) return false;
      if (frame.getAttribute('src') !== LIVE_SRC) {
        frame.setAttribute('src', LIVE_SRC);
        cover.hidden = false;
      }
      return true;
    }

    function probePlayer() {
      try {
        var data = player && player.getVideoData ? player.getVideoData() : null;
        if (data && data.video_id && !streamLive) {
          streamLive = true;
          paintStream();
        }
      } catch (e) { /* sin señal: manda el horario */ }
    }

    function startPlayer() {
      if (player || !window.YT || !YT.Player) return;
      try {
        player = new YT.Player(frame, {
          events: { onReady: probePlayer, onStateChange: probePlayer }
        });
      } catch (e) { player = null; }
    }

    function loadPlayerApi() {
      if (window.YT && window.YT.Player) { startPlayer(); return; }
      if (document.getElementById('yt-api')) return;
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (prev) prev();
        startPlayer();
      };
      var s = document.createElement('script');
      s.id = 'yt-api';
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = function () { /* sin API, queda la hora programada */ };
      document.head.appendChild(s);
    }

    function tickStream() {
      if (streamLive) {
        paintStream();
        return;
      }
      if (Date.now() >= STREAM_START) {
        // Llegó la hora: se muestra el reproductor aunque la detección falle.
        streamLive = true;
        openStreamWindow();
        paintStream();
        return;
      }
      if (openStreamWindow()) {
        loadPlayerApi();
        probePlayer();
      }
    }

    tickStream();
    setInterval(tickStream, 60000);
  })();
