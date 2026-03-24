/* ═══════════════════════════════════════════════════════════
   UNFIT TO FIT — app.js
   Sections:
     1. Custom Cursor
     2. Navigation
     3. Image Slider
     4. Animated Counters
     5. Billing Toggle
     6. Plan Modal
     7. Program Filter
     8. Calorie Calculator
     9. Gym Map / Google Maps
    10. Chatbot (AI + Fallback)
═══════════════════════════════════════════════════════════ */


/* ─────────────────────────────────────────
   1. CUSTOM CURSOR
───────────────────────────────────────── */
const cur  = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');

document.addEventListener('mousemove', (e) => {
  cur.style.left  = e.clientX + 'px';
  cur.style.top   = e.clientY + 'px';
  // Ring follows with a small delay
  setTimeout(() => {
    ring.style.left = e.clientX + 'px';
    ring.style.top  = e.clientY + 'px';
  }, 80);
});


/* ─────────────────────────────────────────
   2. NAVIGATION — Page Switching & Mobile
───────────────────────────────────────── */
function showPage(id) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Show the requested page
  document.getElementById('page-' + id).classList.add('active');
  // Scroll to top smoothly
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMob() {
  document.getElementById('mobNav').classList.toggle('open');
}


/* ─────────────────────────────────────────
   3. IMAGE SLIDER
───────────────────────────────────────── */
let curSlide  = 0;
let slideTimer;
const rail    = document.getElementById('slideRail');
const totalSlides = 4;

function goSlide(i) {
  curSlide = i;
  rail.style.transform = `translateX(-${i * 100}%)`;
  document.querySelectorAll('.slide-dot').forEach((dot, idx) => {
    dot.classList.toggle('on', idx === i);
  });
}

function changeSlide(dir) {
  clearInterval(slideTimer);
  goSlide((curSlide + dir + totalSlides) % totalSlides);
  startSlide();
}

function startSlide() {
  slideTimer = setInterval(() => {
    goSlide((curSlide + 1) % totalSlides);
  }, 5000);
}

// Auto-start slider
startSlide();


/* ─────────────────────────────────────────
   4. ANIMATED COUNTERS
───────────────────────────────────────── */
const statsWrap = document.querySelector('.stats-wrap');
let counted = false;

if (statsWrap) {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      document.querySelectorAll('.cnt').forEach((el) => {
        const target   = parseInt(el.dataset.t);
        const duration = 2000;
        const step     = target / (duration / 16);
        let current    = 0;

        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.floor(current).toLocaleString();
          if (current >= target) clearInterval(timer);
        }, 16);
      });
    }
  }, { threshold: 0.5 });

  observer.observe(statsWrap);
}


/* ─────────────────────────────────────────
   5. BILLING TOGGLE (Monthly / Yearly)
───────────────────────────────────────── */
let isYearly = false;

function toggleBill() {
  isYearly = !isYearly;
  const sw = document.getElementById('bSwitch');
  sw.classList.toggle('on', isYearly);
  document.getElementById('bMonthly').classList.toggle('on', !isYearly);
  document.getElementById('bYearly').classList.toggle('on', isYearly);
  // Update all price amounts
  document.querySelectorAll('.pamt').forEach((el) => {
    el.textContent = isYearly ? el.dataset.y : el.dataset.m;
  });
}

function setBill(type) {
  // Only toggle if current state differs from requested
  if ((type === 'yearly' && !isYearly) || (type === 'monthly' && isYearly)) {
    toggleBill();
  }
}


/* ─────────────────────────────────────────
   6. PLAN MODAL
───────────────────────────────────────── */
function openPlan(planName) {
  document.getElementById('mPlan').textContent = planName;
  document.getElementById('mBox').classList.add('open');
  document.getElementById('mOverlay').classList.add('open');
}

function closePlanModal() {
  document.getElementById('mBox').classList.remove('open');
  document.getElementById('mOverlay').classList.remove('open');
}

async function confirmModal() {
  const full_name = document.getElementById('mName').value.trim();
  const email     = document.getElementById('mEmail').value.trim();
  const phone     = document.getElementById('mPhone').value.trim();
  const plan      = document.getElementById('mPlan').textContent.toLowerCase();

  if (!full_name || !email) {
    alert('Please enter your name and email.');
    return;
  }

  try {
  await fetch('http://localhost/unfittofit/api/register.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, phone, plan, password: '123456' })
    });
    const data = await res.json();

    if (data.success) {
      closePlanModal();
      alert('🎉 Welcome to Unfit to Fit, ' + data.member.full_name + '! Your 7-day free trial starts now.');
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert('Connection error. Make sure XAMPP is running.');
  }
}



/* ─────────────────────────────────────────
   7. PROGRAM FILTER
───────────────────────────────────────── */
function filterP(btn, cat) {
  // Update active filter button
  document.querySelectorAll('.fb').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');

  // Show/hide program cards
  document.querySelectorAll('.prog-item').forEach((card) => {
    card.style.display = (cat === 'all' || card.dataset.c === cat) ? 'block' : 'none';
  });
}


/* ─────────────────────────────────────────
   8. CALORIE CALCULATOR (Mifflin-St Jeor)
───────────────────────────────────────── */
function calcCals() {
  const age    = parseFloat(document.getElementById('cAge').value);
  const weight = parseFloat(document.getElementById('cWeight').value);
  const height = parseFloat(document.getElementById('cHeight').value);
  const gender = document.getElementById('cGender').value;
  const actLvl = parseFloat(document.getElementById('cActivity').value);
  const goal   = parseInt(document.getElementById('cGoal').value);

  if (!age || !weight || !height) {
    alert('Please fill in all fields.');
    return;
  }

  // Mifflin-St Jeor BMR formula
  let bmr;
  if (gender === 'male') {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
  } else {
    bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
  }

  const tdee     = Math.round(bmr * actLvl);
  const calories = tdee + goal;

  // Macro split: 35% protein, 40% carbs, 25% fat
  const protein = Math.round(weight * 2.2);            // 2.2g per kg
  const fat     = Math.round((calories * 0.25) / 9);   // 25% from fat
  const carbs   = Math.round((calories - (protein * 4) - (fat * 9)) / 4);

  // Update UI
  document.getElementById('crpNum').textContent = calories.toLocaleString();
  document.getElementById('crpMacros').innerHTML = `
    <div class="crp-m"><span>${protein}g</span><p>Protein</p></div>
    <div class="crp-m"><span>${carbs}g</span><p>Carbs</p></div>
    <div class="crp-m"><span>${fat}g</span><p>Fat</p></div>
  `;

  const goalLabel = goal < 0 ? 'fat loss' : goal > 0 ? 'muscle gain' : 'maintenance';
  document.getElementById('crpHint').textContent = `Daily target for ${goalLabel}`;
}


/* ─────────────────────────────────────────
   9. GYM FINDER / GOOGLE MAPS
───────────────────────────────────────── */
function findGym() {
  const query = document.getElementById('gymIn').value.trim();
  if (!query) {
    alert('Please enter a city or area name.');
    return;
  }
  loadMap(query + ' gym');
}

function geoGym() {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const src = `https://www.google.com/maps/embed/v1/search?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&q=gym+near+me&center=${latitude},${longitude}&zoom=13`;
      showMap(src);
    },
    () => loadMap('gym near me')
  );
}

function openMap(query) {
  loadMap(query);
}

function loadMap(query) {
  const encoded = encodeURIComponent(query);
  const src = `https://www.google.com/maps/embed/v1/search?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&q=${encoded}`;
  showMap(src);
}

function showMap(src) {
  document.getElementById('mapArea').style.display = 'none';
  const embed = document.getElementById('gEmbed');
  embed.style.display = 'block';
  document.getElementById('gFrame').src = src;
  embed.scrollIntoView({ behavior: 'smooth', block: 'start' });
}


/* ─────────────────────────────────────────
   10. CHATBOT — AI Powered + Fallback
───────────────────────────────────────── */

// ── Open / close ──
function toggleChat() {
  document.getElementById('chatbox').classList.toggle('open');
  document.getElementById('chatBadge').style.display = 'none';
}

// ── Quick reply buttons ──
function qChat(msg) {
  document.getElementById('cbIn').value = msg;
  sendMsg();
}

// ── Local fallback responses (used if API fails) ──
const fallbacks = {
  plans: {
    kw: ['plan', 'price', 'cost', 'membership', 'silver', 'gold', 'platinum', 'fee'],
    r: 'We offer 3 plans:\n\n🥈 Silver – ₹1,499/mo: Unlimited gym + all classes\n🥇 Gold – ₹2,999/mo: +2 nutritionist sessions/week\n💎 Platinum – ₹4,999/mo: Full PT, nutrition & spa access\n\nAll plans start with a 7-day FREE trial. Shall I help you get started?'
  },
  gym: {
    kw: ['gym', 'location', 'near', 'find', 'where', 'branch'],
    r: 'We have 85+ locations across India! 🗺️\n\nTop cities: Mumbai, Delhi, Bangalore, Ahmedabad, Chennai, Pune, Hyderabad.\n\nHead to our Find Gyms page to activate the map and locate your nearest U2F location!'
  },
  nutrition: {
    kw: ['nutrition', 'diet', 'food', 'eat', 'meal', 'calorie', 'protein', 'weight'],
    r: 'Our nutrition programs:\n\n🌿 Fat Loss Protocol – high protein, calorie deficit\n⚡ Performance Fuel – athlete macros & carb cycling\n🌱 Clean Living – whole foods & gut health\n\nNutritionist sessions are included in Gold (2×/wk) and Platinum (4×/wk) plans!'
  },
  start: {
    kw: ['start', 'begin', 'join', 'trial', 'free', 'how', 'new'],
    r: 'Getting started is easy:\n\n1. Choose your plan (Silver/Gold/Platinum)\n2. Begin your 7-day FREE trial – no card needed!\n3. Book your first class on the app\n4. Show up and transform\n\nShall I take you to the Plans page?'
  },
  programs: {
    kw: ['program', 'class', 'workout', 'training', 'hiit', 'yoga', 'strength', 'cardio', 'schedule'],
    r: 'Our programs include:\n\n💪 Strength: Powerlifting, Body Sculpt\n🔥 Cardio: HIIT, Zumba, Circuits\n🧘 Yoga: Power Flow, Meditation\n🏀 Sport: Athletic Conditioning\n\nCheck the Programs page for our full weekly schedule!'
  }
};

// ── Send message (tries Claude API first, then falls back) ──
async function sendMsg() {
  const input = document.getElementById('cbIn');
  const msg   = input.value.trim();
  if (!msg) return;

  addMsg(msg, 'user');
  input.value = '';

  const typingId = showTyping();

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `You are FitBot, AI assistant for "Unfit to Fit" — a premium Indian gym brand.
Key facts:
  - Plans: Silver ₹1499/mo (gym+classes), Gold ₹2999/mo (+nutritionist 2×/wk), Platinum ₹4999/mo (full PT+nutrition+spa)
  - 85+ locations across India
  - 50,000+ active members
  - 7-day free trial on all plans
  - Programs: Strength, HIIT, Yoga, Zumba, Sports coaching
  - Nutrition: Fat Loss, Performance Fuel, Clean Living plans
Be enthusiastic, concise (under 80 words), use emojis. Gently redirect off-topic questions to fitness.`,
        messages: [{ role: 'user', content: msg }]
      })
    });

    removeTyping(typingId);

    if (res.ok) {
      const data = await res.json();
      const text = data.content.map(b => b.text || '').join('');
      addMsg(text, 'bot');
    } else {
      throw new Error('API error');
    }

  } catch (err) {
    removeTyping(typingId);
    // Use local keyword-based fallback
    const lower = msg.toLowerCase();
    let reply = "I'm here to help with plans, programs, nutrition and finding gyms! 💪 What would you like to know?";

    for (const key of Object.keys(fallbacks)) {
      if (fallbacks[key].kw.some(w => lower.includes(w))) {
        reply = fallbacks[key].r;
        break;
      }
    }
    addMsg(reply, 'bot');
  }
}

// ── Render a chat message bubble ──
function addMsg(text, who) {
  const msgs = document.getElementById('cbMsgs');
  const div  = document.createElement('div');
  div.className = 'msg-row ' + (who === 'user' ? 'user' : '');

  // Format **bold** markdown and line breaks
  const formatted = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');

  div.innerHTML = `
    <div>
      <div class="msg-prefix">${who === 'user' ? 'You //' : 'FitBot_v2 //'}</div>
      <div class="msg-bub">${formatted}</div>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

// ── Show animated typing indicator ──
function showTyping() {
  const msgs = document.getElementById('cbMsgs');
  const id   = 'typing-' + Date.now();
  const div  = document.createElement('div');
  div.className = 'msg-row';
  div.id = id;
  div.innerHTML = `
    <div>
      <div class="msg-prefix">FitBot_v2 //</div>
      <div class="msg-bub">
        <div class="typing-dots">
          <div class="td"></div>
          <div class="td"></div>
          <div class="td"></div>
        </div>
      </div>
    </div>
  `;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return id;
}

// ── Remove typing indicator ──
function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}
