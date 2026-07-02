import './smoke.css'

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('smokeCanvas');
  const ctx = canvas.getContext('2d');
  const smokeBg = document.querySelector('.smoke-bg');
  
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
    
    const centerX = width / 2;
    const centerY = height / 2;
    const offsetX = (mouseX - centerX) / centerX;
    const offsetY = (mouseY - centerY) / centerY;
    targetBgX = offsetX * -25;
    targetBgY = offsetY * -25;
    
    clearTimeout(moveTimeout);
    moveTimeout = setTimeout(() => {
      isMoving = false;
    }, 150);
  });

  const particles = [];
  
  class Particle {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 30;
      this.y = y + (Math.random() - 0.5) * 30;
      this.size = Math.random() * 40 + 20; 
      this.maxSize = this.size + Math.random() * 120 + 60; 
      
      this.speedX = (Math.random() - 0.5) * 1.0;
      this.speedY = Math.random() * -1.5 - 0.5;
      
      this.life = 1.0; 
      this.decay = Math.random() * 0.005 + 0.002; 
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.01;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      
      if (this.size < this.maxSize) {
        this.size += 1.0; 
      }
      
      this.rotation += this.rotationSpeed;
      this.life -= this.decay;
    }

    draw(ctx) {
      if (this.life <= 0 || this.size <= 0) return;
      
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      
      ctx.beginPath();
      
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
      
      let alpha = this.life;
      if (this.life > 0.8) {
        alpha = (1.0 - this.life) * 5; 
      } else {
        alpha = this.life / 0.8; 
      }
      
      alpha *= 0.12; // Extremely soft opacity for realistic blending
      
      gradient.addColorStop(0, `rgba(220, 225, 235, ${alpha})`);
      gradient.addColorStop(0.5, `rgba(160, 175, 190, ${alpha * 0.5})`);
      gradient.addColorStop(1, `rgba(80, 90, 100, 0)`);
      
      ctx.fillStyle = gradient;
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over'; 
    
    bgX += (targetBgX - bgX) * 0.1; 
    bgY += (targetBgY - bgY) * 0.1;
    smokeBg.style.setProperty('--bg-x', `${bgX}px`);
    smokeBg.style.setProperty('--bg-y', `${bgY}px`);

    if (isMoving) {
      for (let i = 0; i < 2; i++) {
        particles.push(new Particle(mouseX, mouseY));
      }
    } else {
      if (Math.random() > 0.8) {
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
