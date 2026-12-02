const tg = window.Telegram?.WebApp;
if (tg) { tg.ready(); tg.expand(); }

/* ---------- вибрация ---------- */
function haptic(type) {
  try { tg?.HapticFeedback?.impactOccurred(type || 'light'); } catch (_) {}
}
function notify(type) {
  try { tg?.HapticFeedback?.notificationOccurred(type || 'success'); } catch (_) {}
}

/* ---------- переключение экранов ---------- */
function go(name) {
  document.querySelectorAll('.screen').forEach(function(s) {
    s.classList.remove('active');
  });
  var target = document.querySelector('[data-screen="' + name + '"]');
  if (target) target.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-go]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    haptic();
    go(btn.dataset.go);
  });
});

/* ---------- свайпы кнопками ---------- */
var deck = document.getElementById('deck');

document.querySelectorAll('[data-swipe]').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var card = deck.querySelector('.profile-card');
    if (!card) return;
    var dir = btn.dataset.swipe;
    haptic(dir === 'right' ? 'medium' : 'light');
    card.classList.add('swipe-' + dir);
    setTimeout(function() {
      card.remove();
      if (dir === 'right') {
        notify('success');
        go('match');
      } else {
        renderEmpty();
      }
    }, 380);
  });
});

/* ---------- если анкеты кончились ---------- */
function renderEmpty() {
  if (deck.querySelector('.profile-card')) return;
  deck.innerHTML =
    '<div class="card">' +
      '<h2 class="gradient-text">Пока всё</h2>' +
      '<p class="muted">Анкеты закончились — поток вернётся.</p>' +
      '<p class="muted">💠 Хорошее не тонет.</p>' +
    '</div>';
}

/* ---------- свайпы пальцем ---------- */
var startX = 0, startY = 0, dragging = false;

deck.addEventListener('touchstart', function(e) {
  var card = e.target.closest('.profile-card');
  if (!card) return;
  dragging = true;
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
}, { passive: true });

deck.addEventListener('touchmove', function(e) {
  if (!dragging) return;
  var card = deck.querySelector('.profile-card');
  if (!card) return;
  var dx = e.touches[0].clientX - startX;
  var dy = e.touches[0].clientY - startY;
  card.style.transform = 'translate(' + dx + 'px,' + (dy * 0.2) + 'px) rotate(' + (dx * 0.03) + 'deg)';
}, { passive: true });

deck.addEventListener('touchend', function(e) {
  if (!dragging) return;
  dragging = false;
  var card = deck.querySelector('.profile-card');
  if (!card) return;
  var dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 90) {
    var dir = dx > 0 ? 'right' : 'left';
    haptic('medium');
    card.classList.add('swipe-' + dir);
    setTimeout(function() {
      card.remove();
      if (dir === 'right') { notify('success'); go('match'); }
      else renderEmpty();
    }, 380);
  } else {
    card.style.transition = 'transform 400ms var(--ease-water)';
    card.style.transform = '';
    setTimeout(function() { card.style.transition = ''; }, 420);
  }
});