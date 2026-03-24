/* ═══════════════════════════════════════════════════════════
   BACKEND API CALLS — paste these into app.js
   or add them at the bottom of your existing app.js
═══════════════════════════════════════════════════════════ */

// ── Change this to your actual XAMPP URL ──
const API_BASE = 'http://localhost/unfittofit/api';


/* ─────────────────────────────────────────
   PLAN MODAL — wired to register.php
   Replaces the confirmModal() in app.js
───────────────────────────────────────── */
async function confirmModal() {
  const full_name = document.getElementById('mName').value.trim();
  const email     = document.getElementById('mEmail').value.trim();
  const phone     = document.getElementById('mPhone').value.trim();
  const password  = document.getElementById('mPass').value.trim();
  const plan      = document.getElementById('mPlan').textContent.toLowerCase();
  const errEl     = document.getElementById('modalError');
  const btn       = document.querySelector('#mBox .btn-lime');

  errEl.textContent = '';

  if (!full_name || !email || !password) {
    errEl.textContent = 'Please fill in name, email and password.';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Creating account...';

  try {
    const res  = await fetch(`${API_BASE}/register.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, password, phone, plan })
    });
    const data = await res.json();

    if (data.success) {
      localStorage.setItem('member', JSON.stringify(data.member));
      closePlanModal();
      alert('🎉 Welcome to Unfit to Fit, ' + data.member.full_name + '! Your 7-day free trial starts now.');
    } else {
      errEl.textContent = data.message;
    }
  } catch (err) {
    errEl.textContent = 'Connection error. Make sure XAMPP is running.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Start Free Trial →';
  }
}
async function submitLogin() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const errEl    = document.getElementById('loginError');

  if (!email || !password) {
    if (errEl) errEl.textContent = 'Please enter your email and password.';
    return;
  }

  try {
    const res  = await fetch(`${API_BASE}/login.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (data.success) {
      // Save member info locally
      localStorage.setItem('member', JSON.stringify(data.member));
      alert('Welcome back, ' + data.member.full_name + '! 🎉');
      // TODO: redirect or update UI after login
      // showPage('dashboard');
    } else {
      if (errEl) errEl.textContent = data.message;
      else alert(data.message);
    }
  } catch (err) {
    if (errEl) errEl.textContent = 'Connection error. Is XAMPP running?';
    else alert('Connection error. Is XAMPP running?');
  }
}


/* ─────────────────────────────────────────
   REGISTER
   Call this from your register form's submit button:
   <button onclick="submitRegister()">Create Account</button>
───────────────────────────────────────── */
async function submitRegister() {
  const full_name = document.getElementById('regName').value.trim();
  const email     = document.getElementById('regEmail').value.trim();
  const password  = document.getElementById('regPassword').value.trim();
  const phone     = document.getElementById('regPhone')?.value.trim() || '';
  const plan      = document.getElementById('regPlan')?.value || 'silver';
  const errEl     = document.getElementById('registerError');

  if (!full_name || !email || !password) {
    if (errEl) errEl.textContent = 'Please fill in all required fields.';
    return;
  }

  try {
    const res  = await fetch(`${API_BASE}/register.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, password, phone, plan })
    });
    const data = await res.json();

    if (data.success) {
      localStorage.setItem('member', JSON.stringify(data.member));
      alert('Welcome to Unfit to Fit, ' + data.member.full_name + '! 🎉');
      // TODO: redirect or show dashboard
      // showPage('dashboard');
    } else {
      if (errEl) errEl.textContent = data.message;
      else alert(data.message);
    }
  } catch (err) {
    if (errEl) errEl.textContent = 'Connection error. Is XAMPP running?';
    else alert('Connection error. Is XAMPP running?');
  }
}


/* ─────────────────────────────────────────
   CONTACT FORM
   Call this from your contact form's submit button:
   <button onclick="submitContact()">Send Message</button>
───────────────────────────────────────── */
async function submitContact() {
  const full_name = document.getElementById('contactName').value.trim();
  const email     = document.getElementById('contactEmail').value.trim();
  const phone     = document.getElementById('contactPhone')?.value.trim() || '';
  const subject   = document.getElementById('contactSubject')?.value.trim() || '';
  const message   = document.getElementById('contactMessage').value.trim();
  const errEl     = document.getElementById('contactError');
  const btnEl     = document.getElementById('contactBtn');

  if (!full_name || !email || !message) {
    if (errEl) errEl.textContent = 'Name, email and message are required.';
    return;
  }

  // Disable button while sending
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = 'Sending...'; }

  try {
    const res  = await fetch(`${API_BASE}/contact.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, phone, subject, message })
    });
    const data = await res.json();

    if (data.success) {
      alert('Message sent! We will reply within 24 hours. ✅');
      // Clear the form
      ['contactName','contactEmail','contactPhone','contactSubject','contactMessage']
        .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    } else {
      if (errEl) errEl.textContent = data.message;
      else alert(data.message);
    }
  } catch (err) {
    if (errEl) errEl.textContent = 'Connection error. Is XAMPP running?';
    else alert('Connection error. Is XAMPP running?');
  } finally {
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = 'Send Message'; }
  }
}


/* ─────────────────────────────────────────
   LOGOUT HELPER
   Call from a logout button: <button onclick="logout()">Logout</button>
───────────────────────────────────────── */
function logout() {
  localStorage.removeItem('member');
  alert('You have been logged out.');
  // showPage('home');
}


/* ─────────────────────────────────────────
   CHECK IF LOGGED IN (run on page load)
───────────────────────────────────────── */
function getLoggedInMember() {
  const data = localStorage.getItem('member');
  return data ? JSON.parse(data) : null;
}

// Example: show member name somewhere on page load
// const member = getLoggedInMember();
// if (member) {
//   document.getElementById('memberName').textContent = member.full_name;
// }