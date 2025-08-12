let model, video;
const corners = {tl:false, tr:false, bl:false, br:false};
let unlocked = false;
let particles = [];
let ctx;

async function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    for (let i = 0; i < 150; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 1.5,
            vy: (Math.random() - 0.5) * 1.5,
            size: 2 + Math.random() * 3
        });
    }
    animateParticles();
}

function animateParticles() {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = 'limegreen';
    for (let p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > ctx.canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > ctx.canvas.height) p.vy *= -1;
    }
    requestAnimationFrame(animateParticles);
}

async function initCamera() {
    video = document.createElement('video');
    video.width = 640;
    video.height = 480;
    video.style.display = 'none';
    document.body.appendChild(video);
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    await video.play();
}

async function initModel() {
    model = await faceLandmarksDetection.load(faceLandmarksDetection.SupportedPackages.mediapipeFacemesh);
    detectFace();
}

function checkCorners(x, y) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const margin = 100;

    if (x < margin && y < margin) corners.tl = true;
    if (x > w - margin && y < margin) corners.tr = true;
    if (x < margin && y > h - margin) corners.bl = true;
    if (x > w - margin && y > h - margin) corners.br = true;

    if (Object.values(corners).every(v => v) && !unlocked) {
        unlocked = true;
        denseParticlesAndRedirect();
    }
}

function denseParticlesAndRedirect() {
    particles = [];
    for (let i = 0; i < 500; i++) {
        particles.push({
            x: Math.random() * ctx.canvas.width,
            y: Math.random() * ctx.canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            size: 2 + Math.random() * 4
        });
    }
    setTimeout(() => { window.location.href = "https://nangleps.com"; }, 5000);
}

async function detectFace() {
    const predictions = await model.estimateFaces({ input: video });
    if (predictions.length > 0) {
        const keypoints = predictions[0].scaledMesh;
        const nose = keypoints[1];
        checkCorners(nose[0], nose[1]);
    }
    requestAnimationFrame(detectFace);
}

document.getElementById('startBtn').addEventListener('click', async () => {
    document.getElementById('overlay').style.display = 'none';
    await initCamera();
    await initModel();
});

initParticles();
