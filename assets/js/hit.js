// 官网访问计数（用户 2026-11-26 定，需求单 宣传/官网访问计数_需求.md；隐私政策第 10 条）。
// 只发五项：做了什么 e、哪一页 p、渠道码 c、哪种设备 os、在哪个 App 里打开 w。服务器按天合计次数，不记 IP。
// 不设 Cookie、不用 localStorage / sessionStorage、请求不带来源网址（Referer）、不给访客编号；
// 浏览器开了「不跟踪」（Global Privacy Control / Do Not Track）不发；只在 zhongjihuyi.com 上发（本机文件、测试不发，
// 测试要发时设 window.__gtHitForce = true）。发不出去、服务器慢、出错都不管，页面照常。
(() => {
  'use strict';
  try {
    const ENDPOINT = 'https://api.zhongjihuyi.com:8443/jifa/hit';
    const me = document.currentScript;
    const page = (me && me.dataset.page) || 'other';
    const host = location.hostname;
    const live = host === 'zhongjihuyi.com' || host === 'www.zhongjihuyi.com';
    if (!live && !window.__gtHitForce) return;
    const nav = navigator;
    if (nav.globalPrivacyControl === true || nav.doNotTrack === '1' || window.doNotTrack === '1') return;

    const ua = nav.userAgent || '';
    // 和 site.js 认手机、认 App 的写法一样
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
    const os = isIOS ? 'ios' : /Android/i.test(ua) ? 'android' : 'other';
    const w = /MicroMessenger/i.test(ua) ? 'wechat' : /\bQQ\//i.test(ua) ? 'qq' : /Weibo/i.test(ua) ? 'weibo' : /DingTalk/i.test(ua) ? 'dingtalk' : 'none';
    // 渠道码只读这一页地址里的 from=，不存起来
    let c = 'direct';
    const m = /[?&]from=([^&#]*)/.exec(location.search);
    if (m) {
      let v = '';
      try { v = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (_) { v = ''; }
      c = /^[a-z0-9-]{1,24}$/.test(v) ? v : 'other';
    }

    // 只用 fetch 发：它能明说不带 Cookie、不带来源网址。没有 fetch 的老浏览器这次就不计了（2026-11-28 Codex 审查：原来改用图片发，
    // 图片请求带不带 Cookie 由浏览器定，老浏览器也可能不认 referrerPolicy、照样带来源网址，兑现不了「不带 Cookie、不带来源网址」）
    const send = (e) => {
      if (!window.fetch) return;
      const url = ENDPOINT + '?e=' + e + '&p=' + page + '&c=' + encodeURIComponent(c) + '&os=' + os + '&w=' + w;
      const opts = { method: 'GET', mode: 'no-cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' };
      try {
        fetch(url, Object.assign({ keepalive: true }, opts)).catch(() => {});
        return;
      } catch (_) { /* 老浏览器不认 keepalive：不带它再发一次 */ }
      try {
        fetch(url, opts).catch(() => {});
      } catch (_) { /* 发不出去就算了 */ }
    };

    send('view');

    // 点下载、去 App Store、复制微信号：各算一次（在微信里被拦下来弹说明的也算，看 w 就知道）
    document.addEventListener('click', (ev) => {
      try {
        const t = ev.target && ev.target.closest ? ev.target : null;
        if (!t) return;
        const copy = t.closest('[data-copy="17709090099"]');
        if (copy) { send('copy-wx'); return; }
        const a = t.closest('a[href]');
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (/apps\.apple\.com/.test(href)) send('dl-ios');
        else if (/-lite\.apk(\?|$)/.test(href)) send('dl-lite');
        else if (/\.apk(\?|$)/.test(href)) send('dl-full');
      } catch (_) { /* 不管 */ }
    }, true);
  } catch (_) { /* 计数出任何错都不影响页面 */ }
})();
