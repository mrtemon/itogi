/* ============================================
   War Thunder Tactical Operations - Scripts
   Military HUD Interface
   ============================================ */

// User Configuration Data
const userData = {
    nickname: "mrtemon",
    stats: {
        winRate: 53.33,
        kdRatio: 1.5,
        killsPerBattle: 2.4,
        avgLife: 3.0,
        totalBattles: 6132
    },
    tanks: [
        { name: "XM800T", nation: "USA", type: "Разведка", specs: "20mm|Armored|89 km/h" },
        { name: "XM246", nation: "USA", type: "ЗСУ", specs: "35mm AA|Radar|56 km/h" },
        { name: "M60A3 TTS", nation: "USA", type: "Танк", specs: "105mm|Steel|48 km/h" },
        { name: "M1A1 AIM", nation: "USA", type: "Основной", specs: "120mm|Composite|67 km/h" }
    ]
};

// ============================================
// Snow Animation using Canvas
// ============================================
class SnowEffect {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 100;
        this.mouseX = null;
        this.mouseY = null;
        
        this.init();
    }
    
    init() {
        this.resize();
        this.createParticles();
        this.animate();
        this.addEventListeners();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticles() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            this.particles.push(this.createParticle());
        }
    }
    
    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height - this.canvas.height,
            radius: Math.random() * 2 + 0.5,
            speed: Math.random() * 1 + 0.3,
            wind: Math.random() * 0.3 - 0.15,
            opacity: Math.random() * 0.5 + 0.2,
            oscillation: Math.random() * Math.PI * 2,
            oscillationSpeed: Math.random() * 0.01 + 0.005
        };
    }
    
    addEventListeners() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticles();
        });
        
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
    }
    
    updateParticle(particle) {
        particle.y += particle.speed;
        particle.oscillation += particle.oscillationSpeed;
        particle.x += particle.wind + Math.sin(particle.oscillation) * 0.3;
        
        if (particle.y > this.canvas.height || particle.x < 0 || particle.x > this.canvas.width) {
            Object.assign(particle, this.createParticle());
            particle.y = -10;
        }
    }
    
    drawParticle(particle) {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        this.ctx.fill();
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles.forEach(particle => {
            this.updateParticle(particle);
            this.drawParticle(particle);
        });
        
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================
// Counter Animation Class
// ============================================
class CounterAnimation {
    constructor(element, targetValue, duration = 2000, decimalPlaces = 2) {
        this.element = element;
        this.targetValue = targetValue;
        this.duration = duration;
        this.decimalPlaces = decimalPlaces;
        this.startTime = null;
        this.animationFrame = null;
    }
    
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    animate(currentTime) {
        if (!this.startTime) this.startTime = currentTime;
        const elapsed = currentTime - this.startTime;
        const progress = Math.min(elapsed / this.duration, 1);
        const easedProgress = this.easeOutCubic(progress);
        
        const currentValue = this.targetValue * easedProgress;
        this.element.textContent = currentValue.toFixed(this.decimalPlaces);
        
        if (progress < 1) {
            this.animationFrame = requestAnimationFrame((time) => this.animate(time));
        } else {
            this.element.textContent = this.targetValue.toFixed(this.decimalPlaces);
        }
    }
    
    start() {
        this.element.textContent = '0';
        this.animationFrame = requestAnimationFrame((time) => this.animate(time));
    }
}

// ============================================
// Tank Selector Functionality
// ============================================
class TankSelector {
    constructor() {
        this.thumbnails = document.querySelectorAll('.tank-thumbnail');
        this.mainImage = document.getElementById('main-tank-image');
        this.tankName = document.getElementById('tank-name');
        this.tankSpecs = document.querySelector('.tank-specs');
        this.init();
    }
    
    init() {
        this.thumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', () => {
                this.selectTank(thumbnail);
            });
        });
    }
    
    selectTank(thumbnail) {
        // Remove active class from all
        this.thumbnails.forEach(t => t.classList.remove('active'));
        
        // Add active class to selected
        thumbnail.classList.add('active');
        
        // Get data
        const imageSrc = thumbnail.dataset.image;
        const name = thumbnail.dataset.name;
        const specsString = thumbnail.dataset.specs;
        const specs = specsString.split('|');
        
        // Update main image with smooth transition
        this.mainImage.style.opacity = '0';
        
        setTimeout(() => {
            this.mainImage.src = imageSrc;
            this.mainImage.onload = () => {
                this.mainImage.style.opacity = '1';
            };
        }, 150);
        
        // Update name
        this.tankName.textContent = name;
        
        // Update specs
        const specRows = this.tankSpecs.querySelectorAll('.spec-row');
        specRows.forEach((row, index) => {
            if (specs[index]) {
                const specValue = row.querySelector('.spec-value');
                specValue.textContent = specs[index];
            }
        });
    }
}

// ============================================
// Performance Chart (Simple Canvas)
// ============================================
class PerformanceChart {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.data = [45, 62, 58, 75, 82, 70, 88, 92, 85, 95];
        this.init();
    }
    
    init() {
        this.resize();
        this.draw();
        window.addEventListener('resize', () => {
            this.resize();
            this.draw();
        });
    }
    
    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width - 20;
        this.canvas.height = rect.height - 20;
    }
    
    draw() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        const padding = 5;
        
        ctx.clearRect(0, 0, width, height);
        
        const maxValue = Math.max(...this.data);
        const minValue = Math.min(...this.data);
        const range = maxValue - minValue || 1;
        
        const stepX = (width - padding * 2) / (this.data.length - 1);
        const stepY = (height - padding * 2) / range;
        
        // Draw line
        ctx.beginPath();
        ctx.strokeStyle = '#e8ac1e';
        ctx.lineWidth = 2;
        
        this.data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (value - minValue) * stepY;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        // Draw points
        ctx.fillStyle = '#e8ac1e';
        this.data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (value - minValue) * stepY;
            
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 4; i++) {
            const y = padding + (height - padding * 2) * (i / 3);
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
    }
}

// ============================================
// Scroll Animation Observer
// ============================================
class ScrollObserver {
    constructor() {
        this.animatedElements = new Set();
        this.init();
    }
    
    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animatedElements.has(entry.target)) {
                    this.animatedElements.add(entry.target);
                    entry.target.classList.add('visible');
                    
                    // Trigger counter animation for stat values
                    const statValue = entry.target.querySelector('.stat-value[data-value]');
                    if (statValue && statValue.dataset.value) {
                        const counter = new CounterAnimation(
                            statValue,
                            parseFloat(statValue.dataset.value),
                            2000,
                            statValue.dataset.value.includes('.') ? 2 : 0
                        );
                        counter.start();
                    }
                }
            });
        }, { threshold: 0.2 });
        
        const elements = document.querySelectorAll('.stats-panel, .achievements-panel, .content-area, .featured-tank');
        elements.forEach(el => observer.observe(el));
    }
}

// ============================================
// Video Fallback Handler
// ============================================
class VideoHandler {
    constructor() {
        this.video = document.getElementById('bg-video');
        this.init();
    }
    
    init() {
        this.video.addEventListener('canplay', () => {
            this.video.style.display = 'block';
        });
        
        this.video.addEventListener('error', () => {
            document.querySelector('.video-background').style.background = 
                'linear-gradient(180deg, #0d0d0d 0%, #1a1a1a 50%, #0d0d0d 100%)';
        });
        
        this.video.play().catch(() => {
            document.querySelector('.video-background').style.background = 
                'linear-gradient(180deg, #0d0d0d 0%, #1a1a1a 50%, #0d0d0d 100%)';
        });
    }
}

// ============================================
// HUD Sound Effects (Visual)
// ============================================
class HUDEffects {
    constructor() {
        this.init();
    }
    
    init() {
        // Add click ripple effect
        document.addEventListener('click', (e) => {
            this.createRipple(e.clientX, e.clientY);
        });
    }
    
    createRipple(x, y) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 20px;
            height: 20px;
            border: 2px solid #e8ac1e;
            border-radius: 50%;
            pointer-events: none;
            transform: translate(-50%, -50%);
            animation: ripple 0.6s ease-out forwards;
            z-index: 10000;
        `;
        
        document.body.appendChild(ripple);
        
        // Add animation if not exists
        if (!document.getElementById('ripple-animation')) {
            const style = document.createElement('style');
            style.id = 'ripple-animation';
            style.textContent = `
                @keyframes ripple {
                    0% {
                        width: 0;
                        height: 0;
                        opacity: 1;
                    }
                    100% {
                        width: 60px;
                        height: 60px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => ripple.remove(), 600);
    }
}

// ============================================
// Initialize Everything
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize snow effect
    const snowCanvas = new SnowEffect('snow-canvas');
    
    // Initialize scroll observer
    const scrollObserver = new ScrollObserver();
    
    // Initialize tank selector
    const tankSelector = new TankSelector();
    
    // Initialize performance chart
    const performanceChart = new PerformanceChart('performance-chart');
    
    // Initialize video handler
    new VideoHandler();
    
    // Initialize HUD effects
    new HUDEffects();
    
    // Add hover effects to interactive elements
    const interactiveElements = document.querySelectorAll('.tank-thumbnail, .award-item, .cta-button');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            el.style.transition = 'all 0.2s ease';
        });
    });
    
    // Console welcome message
    console.log('%c WAR THUNDER ', 'font-size: 24px; color: #e8ac1e; background: #0d0d0d; padding: 10px;');
    console.log('%cTACTICAL OPERATIONS 2026', 'font-size: 16px; color: #e0e0e0;');
    console.log('%cPilot: mrtemon | Battles: 6,132 | Win Rate: 53.33%', 'font-size: 12px; color: #888;');
    console.log('%cSYSTEM READY', 'font-size: 14px; color: #4a6741;');
    
    // Set page title
    document.title = 'War Thunder - Tactical Operations 2026';
    
    console.log('✅ War Thunder Tactical Interface loaded successfully!');
});

// ============================================
// Utility Functions
// ============================================

// Format large numbers with spaces
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Generate random tactical message
const tacticalMessages = [
    "TACTICAL ADVANTAGE: ACTIVE",
    "TARGETS ACQUIRED",
    "SYSTEMS NOMINAL",
    "COMBAT READY",
    "ENGAGE AT WILL"
];

function getRandomTacticalMessage() {
    return tacticalMessages[Math.floor(Math.random() * tacticalMessages.length)];
}

// Update status periodically
setInterval(() => {
    const statusText = document.querySelector('.status-text');
    if (statusText && Math.random() > 0.9) {
        statusText.style.opacity = '0.5';
        setTimeout(() => {
            statusText.style.opacity = '1';
        }, 100);
    }
}, 2000);
