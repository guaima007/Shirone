import { createClerkClient } from '@clerk/backend';
import { next } from '@vercel/functions';
import { zhCN } from '@clerk/localizations';
import { authorizeRequest } from './access.mjs';
import { authBrowser } from './auth-browser.mjs';

const origins = ['https://www.ymhzone.xyz', 'https://880.ymhzone.xyz'];
const publishableKey = process.env.CLERK_PUBLISHABLE_KEY ?? '';
const secretKey = process.env.CLERK_SECRET_KEY ?? '';
const ownerId = process.env.MEMBERSHIP_828_OWNER_ID ?? '';
const app = process.env.MEMBERSHIP_APP;
const frontend = Buffer.from(publishableKey.replace(/^pk_live_/, ''), 'base64').toString('ascii');
const configured = /^pk_live_[\w-]+$/.test(publishableKey) && /^sk_live_/.test(secretKey) &&
  frontend === 'clerk.ymhzone.xyz$' && /^user_[A-Za-z0-9]+$/.test(ownerId) &&
  (app === 'blog' || app === 'math');

function connectBrowser(key) {
  return `(async () => {
    const loadScript = (path, attributes = {}) => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://clerk.ymhzone.xyz/npm/' + path;
      script.crossOrigin = 'anonymous';
      for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    await loadScript('@clerk/ui@1/dist/ui.browser.js');
    await loadScript('@clerk/clerk-js@6/dist/clerk.browser.js', {
      'data-clerk-publishable-key': ${JSON.stringify(key)}
    });
    await window.Clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } });
    if (!window.Clerk.isSignedIn) return;
    const container = document.createElement('div');
    container.setAttribute('aria-label', '账户菜单');
    container.style.cssText = 'position:fixed;bottom:1rem;left:1rem;z-index:20';
    document.body.append(container);
    window.Clerk.mountUserButton(container, { afterSignOutUrl: 'https://www.ymhzone.xyz/' });
  })().catch(() => console.warn('账户菜单暂时无法加载'));`;
}

const clerk = configured ? createClerkClient({ publishableKey, secretKey }) : null;
const handler = clerk && authorizeRequest({
  app,
  ownerId,
  publishableKey,
  authScript: authBrowser(zhCN),
  sessionScript: connectBrowser(publishableKey),
  authenticate: request => clerk.authenticateRequest(request, {
    authorizedParties: origins,
    acceptsToken: 'session_token',
  }),
  forward: headers => next({ headers }),
});

export default function proxy(request) {
  return handler ? handler(request) : new Response('账号服务尚未配置。', {
    status: 503,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
