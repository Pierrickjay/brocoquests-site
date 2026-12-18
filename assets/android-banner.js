(function () {
  if (!/Android/i.test(navigator.userAgent))
    return;

  const STORAGE_KEY = 'androidBannerHiddenUntil';
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DAYS_HIDDEN_AFTER_CLOSE = 14;
  const DAYS_HIDDEN_AFTER_CLICK = 90;

  function hiddenUntil() {
    try {
      return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch (e) {
      return 0;
    }
  }

  function hideFor(days) {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now() + days * DAY_MS));
    } catch (e) {}
  }

  if (hiddenUntil() > Date.now())
    return;

  const style = document.createElement('style');
  style.textContent = `
.android-banner{position:fixed;top:0;left:0;right:0;z-index:10000;display:flex;align-items:center;gap:10px;padding:8px 12px;background:#fff;border-bottom:1px solid #e2ddd2;box-shadow:0 1px 4px rgba(0,0,0,.08);font-family:'Nunito',-apple-system,system-ui,sans-serif;color:#1a2417;text-align:left;line-height:1.25}
.android-banner-close{background:none;border:0;padding:0 4px;font-size:22px;line-height:1;color:#8a9387;cursor:pointer}
.android-banner img{width:40px;height:40px;border-radius:9px;flex-shrink:0}
.android-banner-text{flex:1;min-width:0}
.android-banner-text strong{display:block;font-size:15px;font-weight:800}
.android-banner-text span{display:block;font-size:13px;color:#4a5646}
.android-banner-cta{flex-shrink:0;padding:7px 16px;border-radius:999px;background:#3d8b2f;color:#fff;font-size:14px;font-weight:800;text-decoration:none}
`;

  const banner = document.createElement('div');
  banner.className = 'android-banner';
  banner.innerHTML = `
<button type="button" class="android-banner-close" aria-label="Fermer">×</button>
<img src="/apple-touch-icon.png" alt="" width="40" height="40">
<div class="android-banner-text"><strong>BrocoQuests</strong><span>Gratuit sur Google Play</span></div>
<a class="android-banner-cta" href="/app/?src=site&amp;camp=android-banner">Obtenir</a>`;

  const root = document.documentElement;
  const initialPaddingTop = root.style.paddingTop;

  function removeBanner(days) {
    hideFor(days);
    banner.remove();
    root.style.paddingTop = initialPaddingTop;
    root.style.removeProperty('--app-banner-height');
  }

  banner.querySelector('.android-banner-close').addEventListener('click', function () {
    removeBanner(DAYS_HIDDEN_AFTER_CLOSE);
  });
  banner.querySelector('.android-banner-cta').addEventListener('click', function () {
    hideFor(DAYS_HIDDEN_AFTER_CLICK);
  });

  document.head.appendChild(style);
  document.body.prepend(banner);
  // The banner is fixed so it never fights with each page's body layout; the page is pushed down instead.
  // Fixed elements of the page are not pushed: they offset themselves with --app-banner-height
  root.style.paddingTop = banner.offsetHeight + 'px';
  root.style.setProperty('--app-banner-height', banner.offsetHeight + 'px');
})();
