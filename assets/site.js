(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  root.classList.add('js');
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // Reveal key blocks once as they scroll into view
  var targets = document.querySelectorAll('.reveal, .reveal-group, .steps');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('in'); });
  }

  // Hero dashboard notifications
  var box = document.getElementById('toasts');
  if (box) {
    var items = [
      ['bg-navy', '+', 'New job booked', 'Furnace tune-up, Dillon, Thu 8:30'],
      ['bg-green', '$', 'Paid in Square', 'Invoice #1042, $185 by card'],
      ['bg-red', 'E', 'Estimate approved', 'Water heater install, $1,850'],
      ['bg-ink', '\u2605', 'Review request sent', 'After job #318'],
      ['bg-navy', '\u260E', 'Missed call texted back', 'Booking link sent']
    ];
    var make = function (it) {
      var el = document.createElement('div');
      el.className = 'toast enter';
      el.innerHTML = '<span class="ico ' + it[0] + '">' + it[1] + '</span><div><b>' + it[2] + '</b><span>' + it[3] + '</span></div>';
      return el;
    };
    if (reduce) { box.appendChild(make(items[0])); }
    else {
      var i = 0;
      var tick = function () {
        var el = make(items[i % items.length]); i++;
        box.appendChild(el);
        if (box.children.length > 2) {
          var old = box.firstElementChild; old.classList.add('leave');
          setTimeout(function () { old.remove(); }, 400);
        }
      };
      setTimeout(function () { tick(); setInterval(tick, 2800); }, 1200);
    }
  }

  // AI chat demo, plays when scrolled into view, then loops
  var chat = document.getElementById('chat');
  if (chat) {
    var script = [
      ['user', 'Hi! Do you do furnace tune-ups in Frisco? Hoping for this Thursday.'],
      ['bot', 'Yes, Frisco is in our service area. A furnace tune-up is $149. Thursday has these openings:', ['8:30', '11:00', '1:00']],
      ['user', '1:00 works. It\u2019s a gas furnace, about 10 years old.'],
      ['bot', 'Booked: Thursday at 1:00 in Frisco for a gas furnace tune-up. A confirmation is on its way, and your invoice will come from Square when the job is done.'],
      ['sys', 'Job booked and added to the schedule']
    ];
    var add = function (row) {
      var d = document.createElement('div');
      if (row[0] === 'sys') { d.className = 'msg sys pop'; d.textContent = row[1]; }
      else {
        d.className = 'msg ' + row[0] + ' pop';
        if (row[0] === 'bot') { var w = document.createElement('span'); w.className = 'who'; w.textContent = 'Assistant'; d.appendChild(w); }
        d.appendChild(document.createTextNode(row[1]));
        if (row[2]) {
          var s = document.createElement('div'); s.className = 'slots';
          row[2].forEach(function (t) { var x = document.createElement('span'); x.textContent = t; if (t === '1:00') x.className = 'pick'; s.appendChild(x); });
          d.appendChild(s);
        }
      }
      chat.appendChild(d);
    };
    var play = async function () {
      while (true) {
        chat.innerHTML = '';
        for (var k = 0; k < script.length; k++) {
          var row = script[k];
          if (row[0] === 'bot') {
            var t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
            chat.appendChild(t); await sleep(1100); t.remove();
          } else { await sleep(row[0] === 'sys' ? 500 : 900); }
          add(row);
        }
        await sleep(6000);
      }
    };
    if (reduce) { script.forEach(add); }
    else if ('IntersectionObserver' in window) {
      var started = false;
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting && !started) { started = true; o.disconnect(); play(); } }, { threshold: 0.3 }).observe(chat);
    } else { play(); }
  }

  // Cost calculator
  var h = document.getElementById('hours'), r = document.getElementById('rate'), s = document.getElementById('share');
  if (h && r && s) {
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    var fill = function (el) { el.style.setProperty('--fill', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); };
    var calc = function () {
      var hrs = Math.round(h.value * 52 * s.value / 100);
      document.getElementById('o-hours').textContent = h.value;
      document.getElementById('o-rate').textContent = '$' + r.value;
      document.getElementById('o-share').textContent = s.value + '%';
      document.getElementById('r-hours').textContent = fmt(hrs);
      document.getElementById('r-value').textContent = '$' + fmt(Math.round(h.value * 52 * s.value / 100 * r.value));
      [h, r, s].forEach(fill);
    };
    [h, r, s].forEach(function (el) { el.addEventListener('input', calc); });
    calc();
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
