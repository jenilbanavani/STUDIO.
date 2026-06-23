document.addEventListener('DOMContentLoaded', () => {



  /* ==========================================
     2. Page Slider, Pagination & Native Scroll Snapping
     ========================================== */
  const pagButtons = document.querySelectorAll('.pag-btn');
  const slides = document.querySelectorAll('.page-slide');

  function changePage(targetId) {
    const targetSlide = document.getElementById(`slide-${targetId}`);
    if (targetSlide) {
      targetSlide.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function updateActiveStates(targetId) {
    pagButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-target') === String(targetId)) {
        btn.classList.add('active');
      }
    });

    slides.forEach(slide => {
      slide.classList.remove('active');
      if (slide.getAttribute('id') === `slide-${targetId}`) {
        slide.classList.add('active');
      }
    });
  }

  // Hook button click triggers
  pagButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = parseInt(btn.getAttribute('data-target'), 10);
      changePage(targetId);
    });
  });

  // Track active page via IntersectionObserver
  const observerOptions = {
    root: null,
    threshold: 0.5
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const targetId = parseInt(entry.target.getAttribute('id').replace('slide-', ''), 10);
        updateActiveStates(targetId);
      }
    });
  }, observerOptions);

  slides.forEach(slide => {
    observer.observe(slide);
  });

  /* ==========================================
     3. Interactive Background Canvas (Ink Particles)
     ========================================== */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  let cursorX = 0, cursorY = 0;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const maxParticles = 60;

  class Particle {
    constructor(x, y, isClick = false) {
      this.x = x;
      this.y = y;
      this.size = isClick ? Math.random() * 8 + 4 : Math.random() * 3 + 1;
      this.speedX = (Math.random() - 0.5) * (isClick ? 4 : 1.2);
      this.speedY = (Math.random() - 0.5) * (isClick ? 4 : 1.2);
      this.color = Math.random() > 0.85 ? '#e63923' : '#0c0c0d';
      this.alpha = 1;
      this.decay = isClick ? 0.015 : 0.008;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.speedY -= 0.005; // upward drift
      this.alpha -= this.decay;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Mouse trail trigger
  let lastX = 0, lastY = 0;
  window.addEventListener('mousemove', (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;
    const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
    if (dist > 15 && particles.length < maxParticles) {
      particles.push(new Particle(e.clientX, e.clientY));
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  // Click burst trigger
  window.addEventListener('click', (e) => {
    for (let i = 0; i < 15; i++) {
      particles.push(new Particle(e.clientX, e.clientY, true));
    }
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Draw grid near cursor
    ctx.save();
    ctx.strokeStyle = 'rgba(230, 57, 35, 0.03)';
    ctx.lineWidth = 1;
    const gridSpacing = 40;
    for (let x = 0; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    // Connection lines
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      const distToMouse = Math.hypot(cursorX - p1.x, cursorY - p1.y);
      if (distToMouse < 180) {
        ctx.strokeStyle = `rgba(230, 57, 35, ${0.12 * (1 - distToMouse / 180) * p1.alpha})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(cursorX, cursorY);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw();
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }

    requestAnimationFrame(animate);
  }
  animate();

  /* ==========================================
      4. Interactive Mouse Tilt & Parallax Physics
      ========================================== */
  const stampBox = document.getElementById('stamp-box');
  
  // Page 2 panels
  const ichigoLayer = document.getElementById('ichigo-mask-panel');
  const luffyLayer = document.getElementById('luffy-mouth-panel');
  const narutoLayer = document.getElementById('naruto-eyes-panel');
  const typographyLayer = document.getElementById('massive-english-layer');
  const kanji1 = document.getElementById('kanji-1');
  const kanji2 = document.getElementById('kanji-2');

  window.addEventListener('mousemove', (e) => {
    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;
    const offsetX = (e.clientX - screenCenterX) / screenCenterX; // -1 to 1
    const offsetY = (e.clientY - screenCenterY) / screenCenterY; // -1 to 1

    // Slide 1 Stamp Tilt
    if (stampBox) {
      const rect = stampBox.getBoundingClientRect();
      const stampCenterX = rect.left + rect.width / 2;
      const stampCenterY = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - stampCenterX, e.clientY - stampCenterY);

      if (dist < 300) {
        const angleX = (stampCenterY - e.clientY) / 12;
        const angleY = (e.clientX - stampCenterX) / 12;
        stampBox.style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg) scale(1.05)`;
      } else {
        stampBox.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
      }
    }

    // Slide 2 Parallax Layers
    if (kanji1) {
      kanji1.style.transform = `translate(${offsetX * -15}px, ${offsetY * -10}px)`;
    }
    if (kanji2) {
      kanji2.style.transform = `translate(${offsetX * 15}px, ${offsetY * 10}px)`;
    }
    if (luffyLayer) {
      luffyLayer.style.transform = `translate(${offsetX * 10}px, ${offsetY * 15}px)`;
    }
    if (typographyLayer) {
      typographyLayer.style.transform = `translateY(-50%) translate(${offsetX * -12}px, ${offsetY * -12}px)`;
    }
    if (narutoLayer) {
      narutoLayer.style.transform = `translate(${offsetX * -25}px, ${offsetY * -25}px)`;
    }
    if (ichigoLayer) {
      ichigoLayer.style.transform = `translate(${offsetX * 20}px, ${offsetY * -10}px)`;
    }

    // Slide 3 Manga Grid Parallax
    const gridLayer = document.querySelector('.naruto-manga-grid');
    if (gridLayer) {
      gridLayer.style.transform = `translateY(-50%) translate(${offsetX * -15}px, ${offsetY * 15}px)`;
    }

    // Slide 4 Manga Grid Parallax
    const opGridLayer = document.querySelector('.onepiece-manga-grid');
    if (opGridLayer) {
      opGridLayer.style.transform = `translateY(-50%) translate(${offsetX * -15}px, ${offsetY * 15}px)`;
    }

    // Slide 5 Manga Grid Parallax
    const bleachGridLayer = document.querySelector('.bleach-manga-grid');
    if (bleachGridLayer) {
      bleachGridLayer.style.transform = `translateY(-50%) translate(${offsetX * -15}px, ${offsetY * 15}px)`;
    }
  });

  window.addEventListener('mouseleave', () => {
    if (stampBox) stampBox.style.transform = `rotateX(0deg) rotateY(0deg) scale(1)`;
    if (kanji1) kanji1.style.transform = `none`;
    if (kanji2) kanji2.style.transform = `none`;
    if (luffyLayer) luffyLayer.style.transform = `none`;
    if (typographyLayer) typographyLayer.style.transform = `translateY(-50%)`;
    if (narutoLayer) narutoLayer.style.transform = `none`;
    if (ichigoLayer) ichigoLayer.style.transform = `none`;
    const gridLayer = document.querySelector('.naruto-manga-grid');
    if (gridLayer) gridLayer.style.transform = `translateY(-50%)`;
    const opGridLayer = document.querySelector('.onepiece-manga-grid');
    if (opGridLayer) opGridLayer.style.transform = `translateY(-50%)`;
    const bleachGridLayer = document.querySelector('.bleach-manga-grid');
    if (bleachGridLayer) bleachGridLayer.style.transform = `translateY(-50%)`;
  });

  /* ==========================================
     5. Interactive Shonen Editorial Reveal (Hover & Touch Tap)
     ========================================== */
  const interactivePanels = document.querySelectorAll('.crop-panel, .grid-panel');

  // Helper to populate and show the details panel
  function showDetails(panel, slide, infoPanel) {
    const title = panel.getAttribute('data-title');
    const subtitle = panel.getAttribute('data-subtitle');
    const desc = panel.getAttribute('data-desc');
    const ref = panel.getAttribute('data-ref');

    const refEl = infoPanel.querySelector('.info-ref');
    const titleEl = infoPanel.querySelector('.info-title');
    const subtitleEl = infoPanel.querySelector('.info-subtitle');
    const descEl = infoPanel.querySelector('.info-desc');

    if (refEl) refEl.textContent = ref || '';
    if (titleEl) titleEl.textContent = title || '';
    if (subtitleEl) subtitleEl.textContent = subtitle || '';
    if (descEl) descEl.textContent = desc || '';

    slide.classList.add('has-hovered');
    infoPanel.classList.add('visible');
  }

  // Helper to hide details
  function hideDetails(slide, infoPanel) {
    if (infoPanel) {
      infoPanel.classList.remove('visible');
    }
    slide.classList.remove('has-hovered');
    slide.querySelectorAll('.grid-panel, .crop-panel').forEach(p => {
      p.classList.remove('tapped-active');
    });
  }

  interactivePanels.forEach(panel => {
    // DESKTOP: Hover behavior
    panel.addEventListener('mouseenter', () => {
      if (window.innerWidth <= 768) return; // Skip on mobile viewports
      const slide = panel.closest('.page-slide');
      if (!slide) return;
      const infoPanel = slide.querySelector('.editorial-info-panel');
      if (!infoPanel) return;

      showDetails(panel, slide, infoPanel);
    });

    panel.addEventListener('mouseleave', () => {
      if (window.innerWidth <= 768) return; // Skip on mobile viewports
      const slide = panel.closest('.page-slide');
      if (!slide) return;
      const infoPanel = slide.querySelector('.editorial-info-panel');
      
      hideDetails(slide, infoPanel);
    });

    // MOBILE/TABLET: Tap/Click behavior
    panel.addEventListener('click', (e) => {
      if (window.innerWidth > 768) return; // Skip on desktop viewports
      e.stopPropagation(); // Prevent trigger on slide click listener

      const slide = panel.closest('.page-slide');
      if (!slide) return;
      const infoPanel = slide.querySelector('.editorial-info-panel');
      if (!infoPanel) return;

      const isActive = panel.classList.contains('tapped-active');

      if (isActive) {
        // Tapping active image panel closes details
        hideDetails(slide, infoPanel);
      } else {
        // Clear previous active panels in this slide
        slide.querySelectorAll('.grid-panel, .crop-panel').forEach(p => {
          p.classList.remove('tapped-active');
        });
        panel.classList.add('tapped-active');
        showDetails(panel, slide, infoPanel);
      }
    });
  });

  // Attach Close Button Click Listeners (Mobile Details Sheet)
  const closeButtons = document.querySelectorAll('.info-close-btn');
  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slide = btn.closest('.page-slide');
      if (!slide) return;
      const infoPanel = slide.querySelector('.editorial-info-panel');
      hideDetails(slide, infoPanel);
    });
  });

  // Tap slide background (outside interactive zones) to dismiss details sheet on mobile
  slides.forEach(slide => {
    slide.addEventListener('click', (e) => {
      if (window.innerWidth > 768) return;
      // If we didn't click inside any panel, close details
      if (!e.target.closest('.grid-panel') && !e.target.closest('.crop-panel') && !e.target.closest('.editorial-info-panel') && !e.target.closest('.disclaimer-modal')) {
        const infoPanel = slide.querySelector('.editorial-info-panel');
        hideDetails(slide, infoPanel);
      }
    });
  });

  // Disclaimer Modal Logic
  const disclaimerTrigger = document.getElementById('disclaimer-trigger');
  const disclaimerModal = document.getElementById('disclaimer-modal');
  const disclaimerClose = document.getElementById('disclaimer-close');

  if (disclaimerTrigger && disclaimerModal && disclaimerClose) {
    disclaimerTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      disclaimerModal.classList.add('visible');
    });

    disclaimerClose.addEventListener('click', () => {
      disclaimerModal.classList.remove('visible');
    });

    disclaimerModal.addEventListener('click', (e) => {
      if (e.target === disclaimerModal) {
        disclaimerModal.classList.remove('visible');
      }
    });
  }

});
