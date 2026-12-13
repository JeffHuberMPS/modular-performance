// MPS client portal — Firebase Auth (Google sign-in).
// Signing in proves identity only. It does NOT grant access to any client data.
// Access is granted server-side after MPS verifies the account (not built yet).
(function () {
  var cfg = window.MPS_FIREBASE_CONFIG || {};
  var configured = !!cfg.apiKey && cfg.apiKey !== 'REPLACE_ME';

  var loginView = document.getElementById('login-view');
  var appView = document.getElementById('app-view');
  var googleBtn = document.getElementById('google-btn');
  var notice = document.getElementById('config-notice');
  var errorEl = document.getElementById('login-error');
  var emailEl = document.getElementById('user-email');
  var signOutBtn = document.getElementById('sign-out');

  // Tabs ----------------------------------------------------------
  var tabLinks = document.querySelectorAll('.sidebar nav a[data-tab]');
  var panels = document.querySelectorAll('.tab[data-panel]');

  function showTab(name) {
    var found = false;
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === name;
      p.hidden = !on;
      if (on) found = true;
    });
    if (!found) name = 'overview';
    tabLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-tab') === name);
    });
  }
  function currentTab() {
    return (location.hash || '#overview').replace('#', '');
  }
  window.addEventListener('hashchange', function () { showTab(currentTab()); });

  // Views ---------------------------------------------------------
  function showLogin() {
    appView.hidden = true;
    loginView.hidden = false;
  }
  function showApp(user) {
    loginView.hidden = true;
    appView.hidden = false;
    emailEl.textContent = user.email || '';
    showTab(currentTab());
  }

  // Not configured yet: keep the screen honest and do nothing else.
  if (!configured) {
    notice.hidden = false;
    googleBtn.disabled = true;
    showLogin();
    showTab('overview');
    return;
  }

  if (!window.firebase) {
    notice.hidden = false;
    notice.textContent = 'Sign-in could not load. Check your connection and refresh.';
    googleBtn.disabled = true;
    showLogin();
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(cfg);
  }
  var auth = firebase.auth();

  auth.onAuthStateChanged(function (user) {
    if (user) {
      showApp(user);
    } else {
      showLogin();
    }
  });

  googleBtn.addEventListener('click', function () {
    errorEl.hidden = true;
    var provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch(function (err) {
      if (err && err.code === 'auth/popup-closed-by-user') return;
      errorEl.textContent = 'Sign-in failed. Try again, or contact MPS if this keeps happening.';
      errorEl.hidden = false;
    });
  });

  signOutBtn.addEventListener('click', function () {
    auth.signOut();
  });

  showTab(currentTab());
})();
