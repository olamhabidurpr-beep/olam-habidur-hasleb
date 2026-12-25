// Anonymous presence heartbeat for the private management board.
// Temporary session id only (sessionStorage), no names, no fingerprinting.
// Respects Do Not Track. Dashboard page itself is not counted.
(function () {
  try {
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    if (location.pathname.indexOf('management-live') !== -1) return;
    var sid = sessionStorage.getItem('oh-presence-sid');
    if (!sid) {
      sid = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem('oh-presence-sid', sid);
    }
    var source = 'כניסה ישירה';
    try {
      if (document.referrer) {
        var host = new URL(document.referrer).hostname;
        if (host && host !== location.hostname) source = host;
      }
    } catch (e) {}
    var lastKey = '';
    function payload(pageview) {
      return JSON.stringify({
        sid: sid, type: 'heartbeat', pageview: !!pageview,
        path: location.pathname + location.search,
        title: document.title || '', source: source,
      });
    }
    function send(pageview) {
      try {
        fetch('/api/presence', {
          method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: payload(pageview),
        }).catch(function () {});
      } catch (e) {}
    }
    function checkPage() {
      var key = location.pathname + location.search + '|' + document.title;
      if (key !== lastKey) { var first = !lastKey; lastKey = key; send(!first); }
    }
    checkPage();
    setInterval(checkPage, 3000);
    setInterval(function () { send(false); }, 20000);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') send(false);
    });
    window.addEventListener('pagehide', function () {
      try {
        navigator.sendBeacon('/api/presence',
          new Blob([JSON.stringify({ sid: sid, type: 'leave' })], { type: 'application/json' }));
      } catch (e) {}
    });
  } catch (e) {}
})();
