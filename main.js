import './style.css'

document.addEventListener('DOMContentLoaded', () => {
  const hero = document.querySelector('.hero');
  const heroBg = document.querySelector('.hero-bg');
  
  // Set initial position to center before first interaction
  hero.style.setProperty('--x', `50%`);
  hero.style.setProperty('--y', `50%`);
  heroBg.style.setProperty('--bg-x', `0px`);
  heroBg.style.setProperty('--bg-y', `0px`);
  
  let animationFrameId;

  // Smoothing the cursor movement slightly
  let currentX = window.innerWidth / 2;
  let currentY = window.innerHeight / 2;
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  
  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    targetX = e.clientX - rect.left;
    targetY = e.clientY - rect.top;
  });
  
  // Basic lerp function for smooth tracking
  function lerp(start, end, factor) {
    return start + (end - start) * factor;
  }
  
  function animate() {
    currentX = lerp(currentX, targetX, 0.15);
    currentY = lerp(currentY, targetY, 0.15);
    
    hero.style.setProperty('--x', `${currentX}px`);
    hero.style.setProperty('--y', `${currentY}px`);
    
    // Parallax background logic
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    // Calculate offset (-0.5 to 0.5)
    const offsetX = (currentX - centerX) / centerX;
    const offsetY = (currentY - centerY) / centerY;
    
    // Max movement is 20px
    const bgX = offsetX * -20;
    const bgY = offsetY * -20;
    
    heroBg.style.setProperty('--bg-x', `${bgX}px`);
    heroBg.style.setProperty('--bg-y', `${bgY}px`);
    
    animationFrameId = requestAnimationFrame(animate);
  }
  
  // Start animation loop
  animate();
  
  // Clean up if needed
  window.addEventListener('unload', () => {
    cancelAnimationFrame(animationFrameId);
  });
});
