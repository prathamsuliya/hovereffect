import './fire.css'

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('fireCanvas');
  const ctx = canvas.getContext('2d');
  const fireBg = document.querySelector('.fire-bg');
  
  let width, height;
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  window.addEventListener('resize', resize);
  resize();

  let mouseX = width / 2;
  let mouseY = height / 2;
  let isMoving = false;
  let moveTimeout;
  
  let bgX = 0;
  let bgY = 0;
  let targetBgX = 0;
  let targetBgY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMoving = true;
    
    // Parallax logic
    const centerX = width / 2;
    const centerY = height / 2;
    const offsetX = (mouseX - centerX) / centerX;
    const offsetY = (mouseY - centerY) / centerY;
    targetBgX = offsetX * -20;
    targetBgY = offsetY * -20;
    
    clearTimeout(moveTimeout);
    moveTimeout = setTimeout(() => {
      isMoving = false;
    }, 100);
  });

  const particles = [];
  
  class Particle {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 40;
      this.y = y + (Math.random() - 0.5) * 40;
      this.size = Math.random() * 45 + 15; // Base flame size
      this.speedX = (Math.random() - 0.5) * 1.5;
      this.speedY = Math.random() * -4 - 1.5; // Upward drift
      this.life = 1.0; 
      this.decay = Math.random() * 0.03 + 0.015;
      
      // 15% chance to be a flying spark/ember instead of a main flame body
      this.isSpark = Math.random() > 0.85;
      if (this.isSpark) {
        this.size = Math.random() * 5 + 1;
        this.speedY = Math.random() * -6 - 3;
        this.speedX = (Math.random() - 0.5) * 4;
        this.decay = Math.random() * 0.01 + 0.005; // Lives longer
      }
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.isSpark) {
        this.speedX += (Math.random() - 0.5) * 0.8; // flutter horizontally
      } else {
        this.size -= 0.6; // Shrink as it rises
        if (this.size < 0) this.size = 0;
      }
      
      this.life -= this.decay;
    }

    draw(ctx) {
      if (this.life <= 0 || this.size <= 0) return;
      
      ctx.beginPath();
      
      if (this.isSpark) {
        // Sparks are sharp and bright orange/yellow
        ctx.fillStyle = `rgba(255, ${Math.floor(200 * this.life)}, 0, ${this.life})`;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Flame bodies use radial gradients to blend smoothly
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size);
        
        let r = 255;
        // Green transitions from 255 (yellow) down to 0 (red) based on life
        let g = Math.floor(255 * this.life);
        // Blue only exists when very hot/young
        let b = this.life > 0.8 ? Math.floor(255 * ((this.life - 0.8) / 0.2)) : 0;
        
        // The opacity decreases with life, creating smoke-like fade out
        let alpha = this.life * 0.4;

        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        gradient.addColorStop(1, `rgba(${r}, 0, 0, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    // Additive blending makes the overlapping flame particles glow intensely white/yellow in the center
    ctx.globalCompositeOperation = 'lighter'; 
    
    // Animate parallax background
    bgX += (targetBgX - bgX) * 0.15;
    bgY += (targetBgY - bgY) * 0.15;
    fireBg.style.setProperty('--bg-x', `${bgX}px`);
    fireBg.style.setProperty('--bg-y', `${bgY}px`);

    // Emit fire
    if (isMoving) {
      // More flames when dragging the cursor
      for (let i = 0; i < 6; i++) {
        particles.push(new Particle(mouseX, mouseY));
      }
    } else {
      // Steady burn when cursor is still
      if (Math.random() > 0.3) {
        particles.push(new Particle(mouseX, mouseY));
      }
    }

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw(ctx);
      
      if (particles[i].life <= 0 || particles[i].size <= 0) {
        particles.splice(i, 1);
        i--;
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
});
