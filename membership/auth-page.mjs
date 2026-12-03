import { authStyle } from './auth-style.mjs';

const accountOrigin = 'https://accounts.ymhzone.xyz';
const clerkOrigin = 'https://clerk.ymhzone.xyz';
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => escapes[char]);

export function authReturn(origin, value) {
  if (!value?.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/u.test(value)) return new URL('/', origin);
  const destination = new URL(value, origin);
  if (destination.origin !== origin || /^\/(?:sign-in|sign-up)(?:\/|$)/i.test(destination.pathname)) return new URL('/', origin);
  for (const param of ['_vercel_share', 'x-vercel-protection-bypass', 'x-vercel-set-bypass-cookie']) {
    if (destination.searchParams.has(param)) destination.searchParams.delete(param);
  }
  return destination;
}

export function authPath(action, destination) {
  const path = destination.pathname + destination.search + destination.hash;
  return path === '/' ? action : action + '?' + new URLSearchParams({ return: path });
}

export function authPage({ app, action, destination, publishableKey }) {
  const registering = action === '/sign-up';
  const heading = action ? (registering ? '创建账号' : '欢迎回来') : '进入 YMHZ 学习站';
  const signIn = escapeHtml(authPath('/sign-in', destination));
  const signUp = escapeHtml(authPath('/sign-up', destination));
  const portal = new URL(action || '/sign-in', accountOrigin);
  portal.searchParams.set('redirect_url', destination.href);
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#18151e"><title>${heading} · YMHZ</title>
<style>${authStyle}</style>
${app === 'blog' ? '<script defer src="/__membership/cursed-cursor.js"></script>' : ''}
${action ? `<link rel="preconnect" href="${clerkOrigin}" crossorigin>
<script defer crossorigin="anonymous" src="${clerkOrigin}/npm/@clerk/ui@1/dist/ui.browser.js"></script>
<script defer crossorigin="anonymous" data-clerk-publishable-key="${escapeHtml(publishableKey)}" src="${clerkOrigin}/npm/@clerk/clerk-js@6/dist/clerk.browser.js"></script>
<script defer src="/__membership/auth.js"></script>` : ''}
</head><body><div class="shell">
<header class="top"><a class="brand" href="https://www.ymhzone.xyz/"><span class="sigil" aria-hidden="true"></span>YMHZ 学习站</a>${action ? '<a class="home-link" href="https://www.ymhzone.xyz/">← 返回首页</a>' : ''}</header>
<main class="frame">
  <div class="art"><picture><source media="(max-width: 620px)" srcset="/__membership/gojo-mobile.webp"><img src="/__membership/gojo.webp" width="1600" height="900" alt="" fetchpriority="high"></picture>
    <div class="art-caption"><p>咒术回战</p><div class="art-title">无量空处</div></div>
  </div>
  <section class="panel"><div class="panel-inner">
    <p class="eyebrow">${app === 'math' ? '数学错题本' : 'YMHZ 学习站'}</p><h1>${heading}</h1>
    ${action ? `<nav class="tabs" aria-label="账户操作"><a href="${signIn}"${registering ? '' : ' aria-current="page"'}>登录</a><a href="${signUp}"${registering ? ' aria-current="page"' : ''}>注册</a></nav>
    <div id="clerk-mount" data-action="${action}" data-return="${escapeHtml(destination.href)}" data-sign-in="${signIn}" data-sign-up="${signUp}" aria-busy="true"></div>
    <p id="form-status" class="form-wait" role="status">正在加载邮箱表单…</p>
    <p class="fallback">无法加载表单？<a href="${escapeHtml(portal.href)}">使用 Clerk 账户页</a></p>` : `<p class="summary">登录后，继续整理数学错题，也可以阅读项目笔记和数模电复习文章。</p>
    <nav class="entry-actions" aria-label="账户操作"><a href="${signIn}">登录学习站<span aria-hidden="true">↗</span></a><a href="${signUp}">注册账户<span aria-hidden="true">↗</span></a></nav>
    <ul class="features" aria-label="站点功能"><li>数学错题导出</li><li>博客与数模电归档</li></ul>`}
  </div></section>
</main></div></body></html>`;
}
