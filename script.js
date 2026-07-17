/* ========================================
   Ilumitá Estética — Site Scripts
   Motion + Interactions + 3D Carousel
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ========== HEADER SCROLL ==========
  const header = document.getElementById('header');

  window.addEventListener('scroll', () => {
    header.classList.toggle('header--scrolled', window.scrollY > 60);
  }, { passive: true });

  // ========== MOBILE MENU ==========
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  nav.querySelectorAll('.header__link, .header__cta').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ========== FAQ ACCORDION ==========
  document.querySelectorAll('.faq-item__question').forEach(button => {
    button.addEventListener('click', () => {
      const item = button.parentElement;
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.faq-item__question').forEach(b => b.setAttribute('aria-expanded', 'false'));

      if (!isActive) {
        item.classList.add('active');
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ========== SCROLL ANIMATIONS ==========
  const animatedElements = document.querySelectorAll('[data-animate]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay ? parseInt(el.dataset.delay) * 120 : 0;
        setTimeout(() => el.classList.add('visible'), delay);
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  animatedElements.forEach(el => observer.observe(el));

  // ========== SMOOTH SCROLL WITH OFFSET ==========
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ========== PARALLAX on hero image ==========
  const heroFrame = document.querySelector('.hero__image-frame');
  const heroCircle = document.querySelector('.hero__image-circle');

  if (heroFrame && window.innerWidth > 768) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      const rate = scrollY * 0.08;
      heroFrame.style.translate = `0 ${-rate}px`;
      if (heroCircle) {
        heroCircle.style.translate = `0 ${rate * 0.5}px`;
      }
    }, { passive: true });
  }

  // ========== 3D CAROUSEL ==========
  const cards = document.querySelectorAll('.carousel__card');
  const dotsContainer = document.querySelector('.carousel__dots');
  const prevBtn = document.querySelector('.carousel__btn--prev');
  const nextBtn = document.querySelector('.carousel__btn--next');

  if (cards.length > 0) {
    let current = 0;
    const total = cards.length;

    // Create dots
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.classList.add('carousel__dot');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }

    const dots = document.querySelectorAll('.carousel__dot');

    function getPosition(index, active) {
      const diff = index - active;
      const wrappedDiff = ((diff + total) % total);

      if (wrappedDiff === 0) return 'active';
      if (wrappedDiff === 1) return 'next';
      if (wrappedDiff === total - 1) return 'prev';
      if (wrappedDiff === 2) return 'far-next';
      if (wrappedDiff === total - 2) return 'far-prev';
      return 'hidden';
    }

    function updateCarousel() {
      cards.forEach((card, i) => {
        card.className = 'carousel__card';
        const pos = getPosition(i, current);
        card.classList.add(`carousel__card--${pos}`);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle('carousel__dot--active', i === current);
      });
    }

    function goTo(index) {
      current = ((index % total) + total) % total;
      updateCarousel();
    }

    function next() {
      goTo(current + 1);
    }

    function prev() {
      goTo(current - 1);
    }

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    // Click on side cards to navigate
    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (!card.classList.contains('carousel__card--active')) {
          goTo(i);
        }
      });
    });

    // Touch/Swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const carousel = document.querySelector('.carousel');

    carousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) next();
        else prev();
      }
    }, { passive: true });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      const atuacaoSection = document.getElementById('atuacao');
      const rect = atuacaoSection.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        if (e.key === 'ArrowLeft') prev();
        if (e.key === 'ArrowRight') next();
      }
    });

    // Auto-rotate (5s on each card, pause on hover)
    const AUTOPLAY_MS = 5000;
    let autoPlay = setInterval(next, AUTOPLAY_MS);

    carousel.addEventListener('mouseenter', () => clearInterval(autoPlay));
    carousel.addEventListener('mouseleave', () => {
      autoPlay = setInterval(next, AUTOPLAY_MS);
    });

    // Restart timer when user navigates manually
    const restartAutoplay = () => {
      clearInterval(autoPlay);
      autoPlay = setInterval(next, AUTOPLAY_MS);
    };
    [prevBtn, nextBtn].forEach(b => b.addEventListener('click', restartAutoplay));
    cards.forEach(c => c.addEventListener('click', restartAutoplay));
    dots.forEach(d => d.addEventListener('click', restartAutoplay));

    // Initial state
    updateCarousel();
  }

});
