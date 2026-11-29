async function mountAuth(localization) {
  const element = document.getElementById('clerk-mount');
  const status = document.getElementById('form-status');
  if (!element || !status) return;

  const { action, return: destination, signIn, signUp } = element.dataset;
  const clerk = window.Clerk;
  try {
    await clerk.load({
      ui: { ClerkUI: window.__internal_ClerkUICtor },
      localization,
      signInUrl: signIn,
      signUpUrl: signUp,
      signInForceRedirectUrl: destination,
      signUpForceRedirectUrl: destination,
    });
    if (clerk.isSignedIn) {
      window.location.replace(destination);
      return;
    }

    const props = {
      routing: 'hash',
      signInUrl: signIn,
      signUpUrl: signUp,
      forceRedirectUrl: destination,
      appearance: {
        variables: {
          colorPrimary: '#f0cca6',
          colorPrimaryForeground: '#25192c',
          colorBackground: '#1c1721',
          colorForeground: '#fcf4f0',
          colorMuted: '#252030',
          colorMutedForeground: '#c0b5c5',
          colorBorder: '#4a3b53',
          colorInput: '#17131e',
          colorInputForeground: '#fcf4f0',
          borderRadius: '0.66rem',
          fontFamily: 'inherit',
        },
        elements: {
          rootBox: { width: '100%' },
          cardBox: { width: '100%', maxWidth: '100%', background: 'transparent', boxShadow: 'none' },
          card: { width: '100%', padding: '0.9rem 0 1rem', background: 'transparent', boxShadow: 'none' },
          headerTitle: { fontSize: '1.03rem' },
          formFieldInput: { minHeight: '2.75rem' },
          formButtonPrimary: { minHeight: '2.8rem', fontWeight: 700 },
          footer: { background: '#1b1720', border: '1px solid #392e43', borderRadius: '.65rem' },
        },
      },
    };
    if (action === '/sign-up') clerk.mountSignUp(element, props);
    else clerk.mountSignIn(element, props);
    status.hidden = true;
  } catch {
    status.textContent = '暂时无法加载表单。你可以使用下方的 Clerk 账户页。';
  } finally {
    element.setAttribute('aria-busy', 'false');
  }
}

export function authBrowser(localization) {
  return `(${mountAuth.toString()})(${JSON.stringify(localization)});`;
}
