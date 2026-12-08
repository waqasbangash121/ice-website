// Plain JavaScript avoids serialising bundler-specific function helpers into the
// unhydrated recovery document. VM and production HTTP tests execute this source.
export const recoveryAnalyticsScript=String.raw`(() => {
  try {
    const script = document.currentScript;
    if (!script || script.dataset.sent || !script.dataset.recoveryPath || !script.dataset.contentStamp) return;
    const current = Object.fromEntries(document.cookie.split(';').map(value => value.trim().split('=')).filter(pair => pair.length === 2).map(([key, value]) => [key, decodeURIComponent(value)]));
    if (current.ice_staff || current.ice_analytics_consent !== '1') return;
    const choice = JSON.parse(localStorage.getItem('ice-analytics-choice-v1') || 'null');
    if (choice?.value !== 'yes' || typeof choice.expires !== 'number' || choice.expires <= Date.now()) return;
    const setCookie = (name, value, age) => {
      document.cookie = name + '=' + encodeURIComponent(value) + '; Path=/; Max-Age=' + age + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    };
    const id = (name, age) => {
      const existing = current[name];
      const value = existing && /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(existing) ? existing : crypto.randomUUID();
      setCookie(name, value, age);
      return value;
    };
    script.dataset.sent = '1';
    void fetch('/api/content-analytics', {
      method: 'POST', credentials: 'same-origin', mode: 'same-origin',
      headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ eventId: crypto.randomUUID(), navigationId: crypto.randomUUID(), eventName: 'content_view', visitorId: id('ice_analytics_visitor', 31536000), sessionId: id('ice_analytics_session', 1800), path: script.dataset.recoveryPath, contentStamp: script.dataset.contentStamp, consentVersion: '1' })
    }).catch(() => {});
  } catch { /* Optional analytics never obstructs recovery. */ }
})();`;
