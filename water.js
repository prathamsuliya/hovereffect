import './water.css'

document.addEventListener('DOMContentLoaded', () => {
  const turbulence = document.getElementById('turbulence');
  const displacement = document.getElementById('displacement');
  const rippleBg = document.querySelector('.ripple-bg');
  const hero = document.querySelector('.hero');
  
  let frames = 0;
  let rad = Math.PI / 180;
  
  let mouseX = 0;
  let mouseY = 0;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let targetScale = 20; 
  let currentScale = 20;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    rippleBg.style.setProperty('--x', `${x}px`);
    rippleBg.style.setProperty('--y', `${y}px`);
  });

  function animate() {
    frames += 0.5;
    
    // Continuous slow water rippling effect
    const bfx = 0.015 + Math.sin(frames * rad * 0.5) * 0.005;
    const bfy = 0.02 + Math.cos(frames * rad * 0.3) * 0.005;
    turbulence.setAttribute('baseFrequency', `${bfx} ${bfy}`);
    
    // Calculate how fast the mouse is moving
    const dx = mouseX - lastMouseX;
    const dy = mouseY - lastMouseY;
    const speed = Math.sqrt(dx * dx + dy * dy);
    
    // Increase the displacement scale based on mouse speed (up to a max)
    targetScale = 20 + Math.min(speed * 1.5, 80);
    
    // Smoothly interpolate the scale
    currentScale += (targetScale - currentScale) * 0.08;
    displacement.setAttribute('scale', currentScale);
    
    // Lerp last mouse position so the speed slowly decreases when stopping
    lastMouseX += (mouseX - lastMouseX) * 0.2;
    lastMouseY += (mouseY - lastMouseY) * 0.2;
    
    requestAnimationFrame(animate);
  }
  
  animate();
});
