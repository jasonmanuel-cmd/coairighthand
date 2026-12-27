(() => {
  if (location.hostname !== 'sparekeyhq.vercel.app') return;
  const id = 'G-8NJZ2PLMHR';
  const key = 'sparekey.analytics.v1';
  const panel = document.querySelector('#analytics-choice');
  const preferences = document.querySelector('#preferences');
  const restricted = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let active = false;
  function gtag() { window.dataLayer.push(arguments); }
  function enable() {
    if (active || restricted) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    gtag('js', new Date());
    gtag('config', id, {
      cookie_domain: 'none',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: ''
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
    document.addEventListener('click', event => {
      if (active && event.target.closest('a[href^="mailto:"]:not(.ask)')) {
        gtag('event', 'email_link_click', { send_to: id });
      }
    });
  }
  function choose(allow) {
    try { localStorage.setItem(key, allow ? 'allow' : 'decline'); } catch {}
    panel.hidden = true;
    if (allow) enable();
    else {
      window['ga-disable-' + id] = true;
      for (const item of document.cookie.split(';')) {
        const name = item.split('=')[0].trim();
        if (!/^_ga($|_)/.test(name)) continue;
        const expired = name + '=; Max-Age=0; Path=/; Secure';
        document.cookie = expired;
        document.cookie = expired + '; Domain=' + location.hostname;
      }
      if (active) location.reload();
      else window['ga-disable-' + id] = false;
    }
  }
  if (restricted) { choose(false); return; }
  preferences.hidden = false;
  preferences.onclick = () => {
    panel.hidden = false;
    document.querySelector('#decline').focus();
  };
  document.querySelector('#allow').onclick = () => choose(true);
  document.querySelector('#decline').onclick = () => choose(false);
  let prior;
  try { prior = localStorage.getItem(key); } catch {}
  if (prior === 'allow') enable();
  else if (prior !== 'decline') panel.hidden = false;
})();
