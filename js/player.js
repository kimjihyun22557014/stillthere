(() => {
  const frame = document.getElementById('hotelView');
  const fresh = () => ({ rooms: {}, interviews: {}, story: { order: [], pending: [], endingSeen: false } });
  window.HotelGameState = fresh();
  // A fresh page load always opens the title screen, even from a bookmarked room.
  frame.addEventListener('load', () => {
    try {
      document.title = frame.contentDocument.title;
      const url = new URL(frame.contentWindow.location.href);
      if (url.pathname.endsWith('/index.html')) window.HotelGameState = fresh();
      history.replaceState(null, '', 'player.html?scene=' + encodeURIComponent(url.pathname.split('/').pop()));
    } catch (_) {}
  });
  window.addEventListener('pageshow', event => { if (event.persisted) window.location.reload(); });
  frame.src = new URL('index.html', location.href).href;
})();
