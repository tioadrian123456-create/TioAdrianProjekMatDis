/* ========================================
   NAVBAR — scroll shadow & active link
   ======================================== */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight active nav link based on scroll position
  const sections = ['beranda', 'materi', 'kalkulator'];
  let current = 'beranda';

  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 100) {
        current = id;
      }
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      link.classList.add('active');
    }
  });
});

/* ========================================
   HAMBURGER MENU
   ======================================== */
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileMenu = document.getElementById('mobileMenu');

hamburgerBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
  });
});

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
    mobileMenu.classList.remove('open');
  }
});

/* ========================================
   SCROLL REVEAL (Intersection Observer)
   ======================================== */
const revealEls = document.querySelectorAll('.fade-in, .materi-card, .section-header');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger cards
      const delay = entry.target.classList.contains('materi-card')
        ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
        : 0;
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.materi-card, .section-header, .calc-wrapper').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.55s cubic-bezier(0.4,0,0.2,1), transform 0.55s cubic-bezier(0.4,0,0.2,1)';
  revealObserver.observe(el);
});

/* ========================================
   MODULO CALCULATOR
   ======================================== */

/**
 * Core modulo function — always returns a non-negative result.
 * Uses the mathematical definition: result is always in [0, m).
 */
function modulo(a, m) {
  return ((a % m) + m) % m;
}

/**
 * Main calculator handler.
 */
function hitungModulo() {
  const inputA = document.getElementById('inputA');
  const inputM = document.getElementById('inputM');
  const resultDiv = document.getElementById('calcResult');
  const resultValue = document.getElementById('resultValue');
  const resultEquation = document.getElementById('resultEquation');
  const resultSteps = document.getElementById('resultSteps');
  const errorDiv = document.getElementById('calcError');

  // Reset state
  resultDiv.classList.remove('show');
  errorDiv.classList.remove('show');
  errorDiv.innerHTML = '';

  const aStr = inputA.value.trim();
  const mStr = inputM.value.trim();

  // Validation: empty
  if (aStr === '' || mStr === '') {
    showError('<i class="fa-solid fa-circle-exclamation"></i> Mohon isi kedua kolom input terlebih dahulu.');
    return;
  }

  const a = parseInt(aStr, 10);
  const m = parseInt(mStr, 10);

  // Validation: not a number
  if (isNaN(a) || isNaN(m)) {
    showError('<i class="fa-solid fa-circle-exclamation"></i> Input harus berupa bilangan bulat.');
    return;
  }

  // Validation: modulus = 0
  if (m === 0) {
    showError('<i class="fa-solid fa-circle-exclamation"></i> Modulus (m) tidak boleh nol — pembagian dengan nol tidak terdefinisi.');
    return;
  }

  // Validation: modulus negative
  if (m < 0) {
    showError('<i class="fa-solid fa-circle-exclamation"></i> Modulus (m) harus berupa bilangan positif.');
    return;
  }

  // --- Compute ---
  const r = modulo(a, m);
  const q = Math.floor(a / m);

  // Display result
  resultValue.textContent = `${a} mod ${m} = ${r}`;
  resultEquation.textContent = `${a} = ${m} × ${q} + ${r}`;

  // Build step-by-step
  const isNegative = a < 0;
  let stepsHTML = `<div class="steps-title">Langkah Perhitungan</div>`;

  if (isNegative) {
    // Negative number walkthrough
    stepsHTML += stepRow(1, `Bagi ${a} dengan ${m}: ${a} ÷ ${m} = ${(a / m).toFixed(4)}…`);
    stepsHTML += stepRow(2, `Bulatkan ke bawah (floor): q = <span class="hl">${q}</span>`);
    stepsHTML += stepRow(3, `Hitung sisa: ${a} − (${m} × ${q}) = ${a} − (${m * q}) = <span class="hl">${r}</span>`);
    stepsHTML += stepRow(4, `Hasil: ${a} = ${m} × ${q} + <span class="hl">${r}</span>`);
  } else {
    stepsHTML += stepRow(1, `Bagi ${a} dengan ${m}: ${a} ÷ ${m} = ${(a / m).toFixed(4)}…`);
    stepsHTML += stepRow(2, `Ambil hasil bagi bulat: q = <span class="hl">${q}</span>`);
    stepsHTML += stepRow(3, `Hitung sisa: ${a} − (${m} × ${q}) = ${a} − ${m * q} = <span class="hl">${r}</span>`);
    stepsHTML += stepRow(4, `Jadi: ${a} = ${m} × ${q} + <span class="hl">${r}</span>`);
  }

  resultSteps.innerHTML = stepsHTML;
  resultDiv.classList.add('show');

  // Scroll smoothly to result on mobile
  if (window.innerWidth < 640) {
    setTimeout(() => {
      resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }
}

/**
 * Helper: builds a step row HTML string.
 */
function stepRow(num, text) {
  return `<div class="step-row"><span class="sn">${num}</span><span>${text}</span></div>`;
}

/**
 * Helper: shows error message.
 */
function showError(html) {
  const errorDiv = document.getElementById('calcError');
  errorDiv.innerHTML = html;
  errorDiv.classList.add('show');
}

/* Allow Enter key to trigger calculation */
document.getElementById('inputA').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') hitungModulo();
});

document.getElementById('inputM').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') hitungModulo();
});

/* Clear result if inputs change */
['inputA', 'inputM'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    document.getElementById('calcResult').classList.remove('show');
    document.getElementById('calcError').classList.remove('show');
  });
});