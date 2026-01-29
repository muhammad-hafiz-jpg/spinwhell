// Spin Wheel Configuration
const config = {
    colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'],
    segments: 8,
    labels: ['Prize 1', 'Prize 2', 'Prize 3', 'Prize 4', 'Prize 5', 'Prize 6', 'Prize 7', 'Prize 8'],
    spinDuration: 4000,
    textColor: '#ffffff',
    textSize: 16,
    borderColor: '#333333',
    borderWidth: 3,
    wheelSize: 500,
    isSpinning: false
};

// Default configuration
const defaultConfig = JSON.parse(JSON.stringify(config));

// Canvas and context
let canvas = document.getElementById('wheelCanvas');
let ctx = canvas.getContext('2d');

// DOM Elements
const spinBtn = document.getElementById('spinBtn');
const resultText = document.getElementById('resultText');
const settingsToggle = document.getElementById('settingsToggleBtn');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettings = document.getElementById('closeSettings');
const applySettings = document.getElementById('applySettings');
const resetSettings = document.getElementById('resetSettings');

// Settings inputs
const wheelColorInput = document.getElementById('wheelColor');
const wheelSizeInput = document.getElementById('wheelSize');
const spinSpeedInput = document.getElementById('spinSpeed');
const segmentsCountInput = document.getElementById('segmentsCount');
const segmentLabelsInput = document.getElementById('segmentLabels');
const textColorInput = document.getElementById('textColor');
const textSizeInput = document.getElementById('textSize');
const borderColorInput = document.getElementById('borderColor');
const borderWidthInput = document.getElementById('borderWidth');
const bgColorInput = document.getElementById('bgColor');
const btnColorInput = document.getElementById('btnColor');

// Value displays
const wheelSizeValue = document.getElementById('wheelSizeValue');
const spinSpeedValue = document.getElementById('spinSpeedValue');
const textSizeValue = document.getElementById('textSizeValue');
const borderWidthValue = document.getElementById('borderWidthValue');

// Wheel rotation
let currentRotation = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    drawWheel();
    setupEventListeners();
    loadSettings();
});

// Setup event listeners
function setupEventListeners() {
    spinBtn.addEventListener('click', spinWheel);
    settingsToggle.addEventListener('click', () => {
        settingsPanel.classList.remove('hidden');
    });
    closeSettings.addEventListener('click', () => {
        settingsPanel.classList.add('hidden');
    });
    applySettings.addEventListener('click', saveSettings);
    resetSettings.addEventListener('click', resetToDefaults);

    // Range inputs display values
    wheelSizeInput.addEventListener('input', (e) => {
        wheelSizeValue.textContent = e.target.value + 'px';
    });
    spinSpeedInput.addEventListener('input', (e) => {
        spinSpeedValue.textContent = e.target.value + 's';
    });
    textSizeInput.addEventListener('input', (e) => {
        textSizeValue.textContent = e.target.value + 'px';
    });
    borderWidthInput.addEventListener('input', (e) => {
        borderWidthValue.textContent = e.target.value + 'px';
    });
}

// Draw the wheel
function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2 - config.borderWidth;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context state
    ctx.save();

    // Apply rotation
    ctx.translate(centerX, centerY);
    ctx.rotate((currentRotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);

    // Draw segments
    const angleSlice = 360 / config.segments;

    for (let i = 0; i < config.segments; i++) {
        const startAngle = (i * angleSlice - 90) * (Math.PI / 180);
        const endAngle = ((i + 1) * angleSlice - 90) * (Math.PI / 180);

        // Draw segment
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = config.colors[i % config.colors.length];
        ctx.fill();

        // Draw border
        ctx.strokeStyle = config.borderColor;
        ctx.lineWidth = config.borderWidth;
        ctx.stroke();
    }

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
    ctx.fillStyle = config.borderColor;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw text
    ctx.fillStyle = config.textColor;
    ctx.font = `bold ${config.textSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < config.segments; i++) {
        const angle = (i * angleSlice + angleSlice / 2 - 90) * (Math.PI / 180);
        const x = centerX + Math.cos(angle) * (radius * 0.7);
        const y = centerY + Math.sin(angle) * (radius * 0.7);

        // Rotate text
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.PI / 2);
        
        // Handle text wrapping for longer labels
        const label = config.labels[i] || `${i + 1}`;
        ctx.fillText(label, 0, 0);
        
        ctx.restore();
    }

    // Draw pointer
    ctx.restore();
    drawPointer();
}

// Draw pointer at top
function drawPointer() {
    const centerX = canvas.width / 2;
    const pointerHeight = 20;
    const pointerWidth = 15;

    ctx.fillStyle = config.borderColor;
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX - pointerWidth / 2, pointerHeight);
    ctx.lineTo(centerX + pointerWidth / 2, pointerHeight);
    ctx.closePath();
    ctx.fill();
}

// Spin the wheel
function spinWheel() {
    if (config.isSpinning) return;

    config.isSpinning = true;
    spinBtn.disabled = true;

    // Random spin
    const spins = Math.floor(Math.random() * 5) + 5; // 5-10 full rotations
    const extraDegrees = Math.floor(Math.random() * 360);
    const targetRotation = spins * 360 + extraDegrees;

    // Animate spin
    animateSpin(targetRotation);
}

// Animate the spin
function animateSpin(targetRotation) {
    const startRotation = currentRotation;
    const rotationDifference = targetRotation - startRotation;
    const spinDuration = config.spinDuration; // milliseconds
    const startTime = Date.now();

    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / spinDuration, 1);

        // Easing function (ease-out cubic)
        const easeProgress = 1 - Math.pow(1 - progress, 3);

        currentRotation = startRotation + rotationDifference * easeProgress;

        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Animation complete
            currentRotation = targetRotation % 360;
            drawWheel();
            getResult();
            config.isSpinning = false;
            spinBtn.disabled = false;
        }
    }

    animate();
}

// Get the result
function getResult() {
    // Normalize rotation to 0-360
    let normalizedRotation = currentRotation % 360;
    if (normalizedRotation < 0) {
        normalizedRotation += 360;
    }

    // Calculate which segment is at the top
    const angleSlice = 360 / config.segments;
    const segmentIndex = Math.floor((360 - normalizedRotation) / angleSlice) % config.segments;

    const winner = config.labels[segmentIndex] || `Segment ${segmentIndex + 1}`;
    resultText.textContent = `🎉 Winner: ${winner} 🎉`;
}

// Settings Functions
function saveSettings() {
    try {
        // Parse colors
        const colorString = wheelColorInput.value;
        const colors = colorString.split(',').map(c => c.trim()).filter(c => c);
        if (colors.length > 0) {
            config.colors = colors;
        }

        // Parse other settings
        config.wheelSize = parseInt(wheelSizeInput.value);
        config.spinDuration = parseFloat(spinSpeedInput.value) * 1000;
        config.segments = parseInt(segmentsCountInput.value);
        
        const labels = segmentLabelsInput.value.split(',').map(l => l.trim());
        config.labels = labels;

        config.textColor = textColorInput.value;
        config.textSize = parseInt(textSizeInput.value);
        config.borderColor = borderColorInput.value;
        config.borderWidth = parseInt(borderWidthInput.value);

        // Update canvas size
        canvas.width = config.wheelSize;
        canvas.height = config.wheelSize;

        // Update button color
        spinBtn.style.background = `linear-gradient(135deg, ${btnColorInput.value}, ${adjustColor(btnColorInput.value, 20)})`;

        // Update background
        document.body.style.background = bgColorInput.value;

        // Redraw
        drawWheel();

        // Close settings
        settingsPanel.classList.add('hidden');
        alert('Settings applied successfully!');
    } catch (error) {
        alert('Error applying settings: ' + error.message);
    }
}

// Reset to defaults
function resetToDefaults() {
    config.colors = JSON.parse(JSON.stringify(defaultConfig.colors));
    config.segments = defaultConfig.segments;
    config.labels = JSON.parse(JSON.stringify(defaultConfig.labels));
    config.spinDuration = defaultConfig.spinDuration;
    config.textColor = defaultConfig.textColor;
    config.textSize = defaultConfig.textSize;
    config.borderColor = defaultConfig.borderColor;
    config.borderWidth = defaultConfig.borderWidth;
    config.wheelSize = defaultConfig.wheelSize;

    // Update inputs
    wheelColorInput.value = defaultConfig.colors.join(',');
    wheelSizeInput.value = defaultConfig.wheelSize;
    wheelSizeValue.textContent = defaultConfig.wheelSize + 'px';
    spinSpeedInput.value = defaultConfig.spinDuration / 1000;
    spinSpeedValue.textContent = (defaultConfig.spinDuration / 1000) + 's';
    segmentsCountInput.value = defaultConfig.segments;
    segmentLabelsInput.value = defaultConfig.labels.join(',');
    textColorInput.value = defaultConfig.textColor;
    textSizeInput.value = defaultConfig.textSize;
    textSizeValue.textContent = defaultConfig.textSize + 'px';
    borderColorInput.value = defaultConfig.borderColor;
    borderWidthInput.value = defaultConfig.borderWidth;
    borderWidthValue.textContent = defaultConfig.borderWidth + 'px';
    bgColorInput.value = '#f0f0f0';
    btnColorInput.value = '#FF6B6B';

    // Reset visuals
    canvas.width = defaultConfig.wheelSize;
    canvas.height = defaultConfig.wheelSize;
    spinBtn.style.background = 'linear-gradient(135deg, #FF6B6B, #FF8E72)';
    document.body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

    drawWheel();
    alert('Settings reset to default!');
}

// Load settings from localStorage
function loadSettings() {
    const saved = localStorage.getItem('wheelSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            Object.assign(config, settings);

            // Update inputs
            wheelColorInput.value = config.colors.join(',');
            wheelSizeInput.value = config.wheelSize;
            wheelSizeValue.textContent = config.wheelSize + 'px';
            spinSpeedInput.value = config.spinDuration / 1000;
            spinSpeedValue.textContent = (config.spinDuration / 1000) + 's';
            segmentsCountInput.value = config.segments;
            segmentLabelsInput.value = config.labels.join(',');
            textColorInput.value = config.textColor;
            textSizeInput.value = config.textSize;
            textSizeValue.textContent = config.textSize + 'px';
            borderColorInput.value = config.borderColor;
            borderWidthInput.value = config.borderWidth;
            borderWidthValue.textContent = config.borderWidth + 'px';

            // Update visuals
            canvas.width = config.wheelSize;
            canvas.height = config.wheelSize;
            drawWheel();
        } catch (error) {
            console.log('Could not load saved settings');
        }
    }
}

// Save settings to localStorage when apply is clicked
const originalSaveSettings = saveSettings;
function saveSettings() {
    try {
        // Parse colors
        const colorString = wheelColorInput.value;
        const colors = colorString.split(',').map(c => c.trim()).filter(c => c);
        if (colors.length > 0) {
            config.colors = colors;
        }

        // Parse other settings
        config.wheelSize = parseInt(wheelSizeInput.value);
        config.spinDuration = parseFloat(spinSpeedInput.value) * 1000;
        config.segments = parseInt(segmentsCountInput.value);
        
        const labels = segmentLabelsInput.value.split(',').map(l => l.trim());
        config.labels = labels;

        config.textColor = textColorInput.value;
        config.textSize = parseInt(textSizeInput.value);
        config.borderColor = borderColorInput.value;
        config.borderWidth = parseInt(borderWidthInput.value);

        // Save to localStorage
        localStorage.setItem('wheelSettings', JSON.stringify(config));

        // Update canvas size
        canvas.width = config.wheelSize;
        canvas.height = config.wheelSize;

        // Update button color
        spinBtn.style.background = `linear-gradient(135deg, ${btnColorInput.value}, ${adjustColor(btnColorInput.value, 20)})`;

        // Update background
        document.body.style.background = bgColorInput.value;

        // Redraw
        drawWheel();

        // Close settings
        settingsPanel.classList.add('hidden');
        alert('Settings applied successfully!');
    } catch (error) {
        alert('Error applying settings: ' + error.message);
    }
}

// Utility function to adjust color brightness
function adjustColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

// Close settings when clicking outside
document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) && !settingsToggle.contains(e.target)) {
        // Don't close if we're clicking inside settings
    }
});

// Handle window resize for responsive wheel
window.addEventListener('resize', () => {
    // You can add responsive logic here if needed
});
