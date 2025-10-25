// Unique scripts for 1.html
document.addEventListener('DOMContentLoaded', function () {
    const massSlider = document.querySelector('#mass-slider');
    const muSlider = document.querySelector('#mu-slider');
    const distanceSlider = document.querySelector('#distance-slider');
    const massValue = document.querySelector('#mass-value');
    const muValue = document.querySelector('#mu-value');
    const distanceValue = document.querySelector('#distance-value');
    const normalForceEl = document.querySelector('#normal-force');
    const frictionForceEl = document.querySelector('#friction-force');
    const workFrictionEl = document.querySelector('#work-friction');
    const accelerationEl = document.querySelector('#acceleration');
    const runBtn = document.querySelector('#run-sim');
    const resetBtn = document.querySelector('#reset-sim');
    const simPanel = document.querySelector('.simulation-panel');
    let animId;
    const boxContainer = document.createElement('div');
    boxContainer.classList.add('box-container');
    Object.assign(boxContainer.style, {
        position: 'relative',
        height: '80px',
        marginTop: '20px',
        background: '#f0f4ff',
        borderRadius: '8px',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start'
    });
    const resultsPanelNode = document.querySelector('#sim-results');
    if (simPanel && resultsPanelNode) simPanel.insertBefore(boxContainer, resultsPanelNode);
    const box = document.createElement('div');
    box.textContent = '📦';
    Object.assign(box.style, {
        fontSize: '60px',
        position: 'absolute',
        left: '0',
        bottom: '10px'
    });
    boxContainer.appendChild(box);

    function updateSliderValues() {
        massValue.textContent = massSlider.value;
        muValue.textContent = parseFloat(muSlider.value).toFixed(1);
        distanceValue.textContent = distanceSlider.value;
    }
    [massSlider, muSlider, distanceSlider].forEach(slider => {
        slider.addEventListener('input', updateSliderValues);
    });

    function animateValue(el, start, end, duration, suffix = '') {
        let startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            let progress = timestamp - startTime;
            let fraction = Math.min(progress / duration, 1);
            el.textContent = (start + (end - start) * fraction).toFixed(2) + suffix;
            if (fraction < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    function runSimulation() {
        cancelAnimationFrame(animId);
        const mass = parseFloat(massSlider.value);
        const mu = parseFloat(muSlider.value);
        const distance = parseFloat(distanceSlider.value);
        const g = 9.8;
        const normalForce = mass * g;
        const frictionForce = mu * normalForce;
        const workFriction = frictionForce * distance;
        const acceleration = frictionForce / mass;
        const duration = 1500;
        animateValue(normalForceEl, 0, normalForce, duration, ' N');
        animateValue(frictionForceEl, 0, frictionForce, duration, ' N');
        animateValue(workFrictionEl, 0, workFriction, duration, ' J');
        animateValue(accelerationEl, 0, acceleration, duration, ' m/s²');
        let start = null;
        const maxX = boxContainer.offsetWidth - 40;
        function animateBox(timestamp) {
            if (!start) start = timestamp;
            let t = (timestamp - start) / 1000;
            let fraction = Math.min(t * 0.5, 1);
            box.style.left = (fraction * maxX * (distance / 50)) + 'px';
            if (fraction < 1) {
                animId = requestAnimationFrame(animateBox);
            }
        }
        animId = requestAnimationFrame(animateBox);
    }

    function resetSimulation() {
        cancelAnimationFrame(animId);
        box.style.left = '0px';
        normalForceEl.textContent = '0.00 N';
        frictionForceEl.textContent = '0.00 N';
        workFrictionEl.textContent = '0.00 J';
        accelerationEl.textContent = '0.00 m/s²';
    }

    runBtn.addEventListener('click', runSimulation);
    resetBtn.addEventListener('click', resetSimulation);

    updateSliderValues();
});

// Unique scripts for 2.html
document.addEventListener('DOMContentLoaded', function () {
    const aSlider = document.getElementById('a-slider');
    const bSlider = document.getElementById('b-slider');
    const cSlider = document.getElementById('c-slider');
    const timeSlider = document.getElementById('time-slider');
    const aValue = document.getElementById('a-value');
    const bValue = document.getElementById('b-value');
    const cValue = document.getElementById('c-value');
    const timeValue = document.getElementById('time-value');
    const statusEl = document.getElementById('status');
    const heightEl = document.getElementById('height');
    const velocityEl = document.getElementById('velocity');
    const accelerationEl = document.getElementById('acceleration');
    const maxHeightEl = document.getElementById('max-height');
    const runBtn = document.getElementById('run-sim');
    const resetBtn = document.getElementById('reset-sim');
    let animId;
    let isAnimating = false;
    const rocketContainer = document.querySelector('.rocket-container');
    const rocket = document.getElementById('rocket');
    const flame = document.getElementById('flame');
    const ctx = document.getElementById('heightChart').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [{
                label: 'Height over Time',
                data: [],
                borderColor: 'rgb(0, 120, 255)',
                backgroundColor: 'rgba(0,120,255,0.08)',
                tension: 0.15,
                fill: true,
                pointRadius: 3,
                showLine: true
            }, {
                label: 'Rocket position',
                data: [],
                type: 'scatter',
                pointRadius: 6,
                backgroundColor: 'rgb(220,20,60)',
                borderColor: 'rgba(220,20,60,0.9)',
                showLine: false
            }]
        },
        options: {
            responsive: true,
            interaction: { mode: 'nearest', intersect: false },
            scales: {
                x: {
                    type: 'linear',
                    title: { display: true, text: 'Time (s)' },
                    min: 0,
                    max: 10
                },
                y: {
                    title: { display: true, text: 'Height (m)' },
                    min: 0
                }
            }
        }
    });
    const scenarioFormula = document.getElementById('scenario-formula');
    const coreFormula = document.getElementById('core-formula');
    let a = 5, b = 3, c = 2, t = 0;

    function updateSliderValues() {
        aValue.textContent = a.toFixed(1);
        bValue.textContent = b.toFixed(1);
        cValue.textContent = c.toFixed(1);
        timeValue.textContent = t.toFixed(1);
    }

    function calculatePhysics(time) {
        let height = a * time * time + b * time + c;
        const velocity = 2 * a * time + b;
        const acceleration = 2 * a;
        let status = 'In Flight';
        if (height < 0) {
            height = 0;
            status = 'Landed';
        } else if (time === 0) {
            status = 'Ready';
        }
        return { height, velocity, acceleration, status };
    }

    function updateSimulation(animate = false) {
        const { height, velocity, acceleration, status } = calculatePhysics(t);
        statusEl.textContent = status;
        heightEl.textContent = height.toFixed(2) + ' meters';
        velocityEl.textContent = velocity.toFixed(2) + ' m/s';
        accelerationEl.textContent = acceleration.toFixed(2) + ' m/s²';
        let maxH;
        let tMax = 10;
        if (a < 0) {
            const tVertex = -b / (2 * a);
            if (tVertex > 0 && tVertex < 10) tMax = tVertex;
        }
        maxH = calculatePhysics(tMax).height;
        maxHeightEl.textContent = maxH.toFixed(2) + ' meters';
        const signB = b >= 0 ? '+' : '';
        const signC = c >= 0 ? '+' : '';
        const formulaStr = `h(t) = ${a.toFixed(1)}t² ${signB}${b.toFixed(1)}t ${signC}${c.toFixed(1)}`;
        if (scenarioFormula) scenarioFormula.textContent = formulaStr;
        if (coreFormula) coreFormula.textContent = formulaStr.replace(/t/g, 'x');
        const points = [];
        const endTime = Math.max(0, t);
        for (let time = 0; time <= endTime; time += 0.1) {
            const tt = parseFloat(time.toFixed(1));
            points.push({ x: tt, y: calculatePhysics(tt).height });
        }
        if (points.length === 0) points.push({ x: 0, y: calculatePhysics(0).height });
        chart.data.datasets[0].data = points;
        chart.data.datasets[1].data = [{ x: parseFloat(t.toFixed(1)), y: height }];
        chart.options.scales.y.max = Math.max(1, Math.ceil(maxH * 1.1));
        chart.update();
        const containerHeight = rocketContainer.offsetHeight - 70;
        const scaledY = (height / Math.max(1, maxH)) * containerHeight;
        rocket.style.transform = 'rotate(-45deg)';
        rocket.style.transition = animate ? 'bottom 0.1s ease' : 'none';
        rocket.style.bottom = scaledY + 'px';
        flame.style.bottom = (scaledY - 40) + 'px';
        const bubble = document.getElementById('rocket-bubble');
        if (bubble) {
            bubble.style.display = 'flex';
            bubble.textContent = `t: ${t.toFixed(1)}s • h: ${height.toFixed(2)}m`;
            const rocketRect = rocket.getBoundingClientRect();
            const containerRect = rocketContainer.getBoundingClientRect();
            let left = (rocketRect.left + rocketRect.width / 2) - containerRect.left;
            let topPx = containerRect.height - scaledY - rocketRect.height - 12;
            const bubbleW = bubble.offsetWidth || 80;
            const bubbleH = bubble.offsetHeight || 32;
            const halfW = bubbleW / 2;
            left = Math.max(halfW + 6, Math.min(containerRect.width - halfW - 6, left));
            const minTop = 6;
            const maxTop = containerRect.height - bubbleH - 6;
            topPx = Math.max(minTop, Math.min(maxTop, topPx));
            bubble.style.left = left + 'px';
            bubble.style.top = topPx + 'px';
            if (topPx <= minTop + 2) {
                bubble.style.opacity = '0';
            } else {
                bubble.style.opacity = '1';
            }
        }
        const pointsAnim = [];
        const endTimeAnim = Math.max(0, t);
        for (let time = 0; time <= endTimeAnim; time += 0.1) {
            const tt = parseFloat(time.toFixed(1));
            pointsAnim.push({ x: tt, y: calculatePhysics(tt).height });
        }
        if (pointsAnim.length === 0) pointsAnim.push({ x: 0, y: calculatePhysics(0).height });
        chart.data.datasets[0].data = pointsAnim;
        chart.data.datasets[1].data = [{ x: parseFloat(t.toFixed(1)), y: height }];
        chart.options.scales.y.max = Math.max(1, Math.ceil(maxH * 1.1));
        chart.update();
        flame.style.bottom = (scaledY - 40) + 'px';
    }

    aSlider.addEventListener('input', () => {
        a = parseFloat(aSlider.value);
        updateSliderValues();
        updateSimulation();
    });
    bSlider.addEventListener('input', () => {
        b = parseFloat(bSlider.value);
        updateSliderValues();
        updateSimulation();
    });
    cSlider.addEventListener('input', () => {
        c = parseFloat(cSlider.value);
        updateSliderValues();
        updateSimulation();
    });
    timeSlider.addEventListener('input', () => {
        t = parseFloat(timeSlider.value);
        updateSliderValues();
        updateSimulation(true);
    });

    function launchRocket() {
        if (isAnimating) {
            stopAnimation();
            return;
        }
        isAnimating = true;
        runBtn.textContent = '⏸ Pause';
        flame.style.display = 'block';
        t = 0;
        timeSlider.value = t;
        updateSliderValues();
        let startTime = null;
        const animationSpeed = 0.5;

        function animate(timestamp) {
            if (!startTime) startTime = timestamp;
            const elapsed = (timestamp - startTime) / 1000 * animationSpeed;
            t = Math.min(elapsed, 10);
            timeSlider.value = t;
            updateSliderValues();
            updateSimulation(true);
            const { height } = calculatePhysics(t);
            if (t < 10 && (a >= 0 || height > 0)) {
                animId = requestAnimationFrame(animate);
            } else {
                stopAnimation();
            }
        }
        animId = requestAnimationFrame(animate);
    }

    function stopAnimation() {
        cancelAnimationFrame(animId);
        isAnimating = false;
        runBtn.textContent = '▶ Launch Rocket';
        flame.style.display = 'none';
    }

    runBtn.addEventListener('click', launchRocket);

    resetBtn.addEventListener('click', () => {
        stopAnimation();
        a = 5; b = 3; c = 2; t = 0;
        aSlider.value = a; bSlider.value = b; cSlider.value = c; timeSlider.value = t;
        updateSliderValues();
        updateSimulation();
    });

    updateSliderValues();
    updateSimulation();
});
