import './lightning.css'

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('lightningCanvas');
  const ctx = canvas.getContext('2d');
  const lightningBg = document.querySelector('.lightning-bg');
  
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
  let lastMouseX = mouseX;
  let lastMouseY = mouseY;
  
  let bgX = 0;
  let bgY = 0;
  let targetBgX = 0;
  let targetBgY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Parallax logic
    const centerX = width / 2;
    const centerY = height / 2;
    const offsetX = (mouseX - centerX) / centerX;
    const offsetY = (mouseY - centerY) / centerY;
    targetBgX = offsetX * -25;
    targetBgY = offsetY * -25;
  });

  // Procedural lightning using midpoint displacement (industry standard for realism)
  class RealisticLightning {
    constructor(startX, startY, endX, endY) {
      this.startX = startX;
      this.startY = startY;
      this.segments = [];
      // Generate the fractal path
      this.generateBolt(startX, startY, endX, endY, 1.0, 0);
      
      this.life = 1.0; 
      // Real lightning strikes instantly and vanishes, sometimes flickering
      // The life decay is extremely fast
    }

    generateBolt(x1, y1, x2, y2, thickness, depth) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const distance = Math.hypot(dx, dy);
      
      // Base case: segment is small enough or max depth reached
      if (distance < 15 || depth > 6) {
        this.segments.push({x1, y1, x2, y2, thickness});
        return;
      }
      
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      
      // Random displacement perpendicular to the line for jaggedness
      const offsetAmount = distance * 0.25; 
      const offset = (Math.random() - 0.5) * 2 * offsetAmount;
      
      const angle = Math.atan2(dy, dx);
      const displacedX = midX + Math.cos(angle + Math.PI / 2) * offset;
      const displacedY = midY + Math.sin(angle + Math.PI / 2) * offset;
      
      // Recursive calls to subdivide
      this.generateBolt(x1, y1, displacedX, displacedY, thickness, depth + 1);
      this.generateBolt(displacedX, displacedY, x2, y2, thickness, depth + 1);
      
      // Generate branches splitting off the main trunk
      if (Math.random() > 0.55 && depth < 4) {
         const branchAngle = angle + (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 0.8 + 0.3);
         const branchLength = distance * (Math.random() * 0.7 + 0.3);
         const bx = displacedX + Math.cos(branchAngle) * branchLength;
         const by = displacedY + Math.sin(branchAngle) * branchLength;
         
         // Branches are thinner
         this.generateBolt(displacedX, displacedY, bx, by, thickness * 0.5, depth + 1);
      }
    }
    
    draw(ctx) {
      if (this.life <= 0) return;
      
      if (Math.random() > this.life + 0.4) return; 

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      
      // Atmospheric cloud illumination (giant soft glow at the origin)
      const grad = ctx.createRadialGradient(this.startX, this.startY, 0, this.startX, this.startY, 800);
      grad.addColorStop(0, `rgba(180, 200, 255, ${this.life * 0.15})`);
      grad.addColorStop(1, 'rgba(180, 200, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      // Multi-pass optical bloom (looks 100x better than shadowBlur)
      const passes = [
        { w: 35, a: 0.04, c: '50, 100, 255' },
        { w: 15, a: 0.15, c: '100, 150, 255' },
        { w: 5, a: 0.5, c: '200, 220, 255' },
        { w: 2, a: 1.0, c: '255, 255, 255' }
      ];

      for (const pass of passes) {
        ctx.beginPath();
        for (const seg of this.segments) {
          const lw = pass.w * seg.thickness;
          if (lw > 0.5) {
             ctx.moveTo(seg.x1, seg.y1);
             ctx.lineTo(seg.x2, seg.y2);
          }
        }
        ctx.strokeStyle = `rgba(${pass.c}, ${this.life * pass.a})`;
        ctx.lineWidth = pass.w;
        ctx.stroke();
      }

      this.life -= 0.18; // Very fast decay
    }
  }

  let strikes = [];
  let flashIntensity = 0.4; 

  function animate() {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    
    bgX += (targetBgX - bgX) * 0.15;
    bgY += (targetBgY - bgY) * 0.15;
    lightningBg.style.setProperty('--bg-x', `${bgX}px`);
    lightningBg.style.setProperty('--bg-y', `${bgY}px`);

    const dx = mouseX - lastMouseX;
    const dy = mouseY - lastMouseY;
    const speed = Math.hypot(dx, dy);
    
    lastMouseX += (mouseX - lastMouseX) * 0.5;
    lastMouseY += (mouseY - lastMouseY) * 0.5;

    // Trigger strike! 
    if ((speed > 60 && strikes.length === 0) || Math.random() > 0.985) {
      
      const startX = mouseX + (Math.random() - 0.5) * 800; 
      const startY = -100; 
      
      let endX = mouseX + (Math.random() - 0.5) * 100;
      let endY = mouseY + (Math.random() - 0.5) * 100;
      
      if (speed < 10 && Math.random() > 0.4) {
          endX = width * Math.random();
          endY = height * 0.7 + Math.random() * 300; 
      }
      
      strikes.push(new RealisticLightning(startX, startY, endX, endY));
      flashIntensity = 1.3; 
    }
    
    if (Math.random() > 0.99) {
       flashIntensity = 0.8;
    }

    if (flashIntensity > 0.4) {
      flashIntensity -= 0.12;
    } else {
      flashIntensity = 0.4;
    }
    lightningBg.style.setProperty('--flash', flashIntensity);

    for (let i = 0; i < strikes.length; i++) {
      strikes[i].draw(ctx);
      if (strikes[i].life <= 0) {
        strikes.splice(i, 1);
        i--;
      }
    }
    
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(animate);
  }

  animate();
});
