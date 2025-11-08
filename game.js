// Game state
let detector = null;
let webcamRunning = false;
let isPlaying = false;
let currentGesture = 'none';
let playerChoice = null;
let computerChoice = null;

// DOM elements
const webcamElement = document.getElementById('webcam');
const canvasElement = document.getElementById('canvas');
const canvasCtx = canvasElement.getContext('2d');
const playButton = document.getElementById('playButton');
const gestureDisplay = document.getElementById('gestureDisplay');
const countdownDisplay = document.getElementById('countdownDisplay');
const gameStatus = document.getElementById('gameStatus');
const resultSection = document.getElementById('resultSection');
const playerChoiceDisplay = document.getElementById('playerChoice');
const computerChoiceDisplay = document.getElementById('computerChoice');
const winnerDisplay = document.getElementById('winnerDisplay');
const logContainer = document.getElementById('logContainer');

// Gesture emojis
const gestureEmojis = {
    'rock': '✊',
    'paper': '🖐️',
    'scissors': '✌️',
    'none': '❓'
};

// Initialize the application
async function init() {
    addLog('🚀 Initializing hand gesture detection...');

    try {
        // Setup webcam
        await setupWebcam();

        // Initialize hand detector
        await initHandDetector();

        addLog('✅ System ready! Click "Play" to start.');

        // Start detection loop
        detectHands();

    } catch (error) {
        console.error('Initialization error:', error);
        addLog('❌ Error: ' + error.message);
    }
}

// Setup webcam
async function setupWebcam() {
    return new Promise((resolve, reject) => {
        navigator.mediaDevices.getUserMedia({
            video: {
                width: 640,
                height: 480,
                facingMode: 'user'
            }
        })
        .then(stream => {
            webcamElement.srcObject = stream;
            webcamElement.addEventListener('loadeddata', () => {
                webcamRunning = true;
                // Set canvas dimensions to match video
                canvasElement.width = webcamElement.videoWidth;
                canvasElement.height = webcamElement.videoHeight;
                addLog('📹 Webcam connected successfully');
                resolve();
            });
        })
        .catch(err => {
            addLog('❌ Failed to access webcam: ' + err.message);
            reject(err);
        });
    });
}

// Initialize hand detector using MediaPipe
async function initHandDetector() {
    addLog('🔄 Loading hand detection model...');

    try {
        // Use TensorFlow.js HandPose Detection with MediaPipe
        const model = handPoseDetection.SupportedModels.MediaPipeHands;
        const detectorConfig = {
            runtime: 'tfjs',
            modelType: 'full',
            maxHands: 1,
            solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915'
        };

        detector = await handPoseDetection.createDetector(model, detectorConfig);
        addLog('✅ Hand detection model loaded');
    } catch (error) {
        console.error('Error loading hand detector:', error);
        addLog('❌ Failed to load hand detection model');
        throw error;
    }
}

// Detect hands continuously
async function detectHands() {
    if (!webcamRunning || !detector) {
        requestAnimationFrame(detectHands);
        return;
    }

    try {
        const hands = await detector.estimateHands(webcamElement);

        // Clear canvas
        canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

        if (hands.length > 0) {
            const hand = hands[0];

            // Draw hand landmarks
            drawHand(hand);

            // Detect gesture
            currentGesture = detectGesture(hand);
            gestureDisplay.textContent = gestureEmojis[currentGesture] + ' ' + currentGesture.toUpperCase();
        } else {
            currentGesture = 'none';
            gestureDisplay.textContent = gestureEmojis['none'] + ' NONE';
        }
    } catch (error) {
        console.error('Detection error:', error);
    }

    requestAnimationFrame(detectHands);
}

// Draw hand landmarks on canvas
function drawHand(hand) {
    const keypoints = hand.keypoints;

    // Draw connections
    canvasCtx.strokeStyle = '#00FF00';
    canvasCtx.lineWidth = 2;

    const connections = [
        [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
        [0, 5], [5, 6], [6, 7], [7, 8], // Index
        [0, 9], [9, 10], [10, 11], [11, 12], // Middle
        [0, 13], [13, 14], [14, 15], [15, 16], // Ring
        [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
        [5, 9], [9, 13], [13, 17] // Palm
    ];

    connections.forEach(([start, end]) => {
        const startPoint = keypoints[start];
        const endPoint = keypoints[end];
        canvasCtx.beginPath();
        canvasCtx.moveTo(startPoint.x, startPoint.y);
        canvasCtx.lineTo(endPoint.x, endPoint.y);
        canvasCtx.stroke();
    });

    // Draw keypoints
    canvasCtx.fillStyle = '#FF0000';
    keypoints.forEach(point => {
        canvasCtx.beginPath();
        canvasCtx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
        canvasCtx.fill();
    });
}

// Detect gesture based on hand landmarks
function detectGesture(hand) {
    const keypoints = hand.keypoints;

    // Get finger tip and base positions
    const thumbTip = keypoints[4];
    const indexTip = keypoints[8];
    const middleTip = keypoints[12];
    const ringTip = keypoints[16];
    const pinkyTip = keypoints[20];

    const thumbMCP = keypoints[2];  // Thumb knuckle
    const indexMCP = keypoints[5];  // Index knuckle
    const middleMCP = keypoints[9];  // Middle knuckle
    const ringMCP = keypoints[13];  // Ring knuckle
    const pinkyMCP = keypoints[17];  // Pinky knuckle
    const wrist = keypoints[0];

    // Helper function to calculate distance between two points
    function distance(p1, p2) {
        return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
    }

    // Calculate if fingers are extended based on distance from wrist
    // A finger is extended if tip is significantly farther from wrist than its MCP joint
    const indexTipDist = distance(indexTip, wrist);
    const indexMCPDist = distance(indexMCP, wrist);
    const indexExtended = indexTipDist > indexMCPDist * 1.2;

    const middleTipDist = distance(middleTip, wrist);
    const middleMCPDist = distance(middleMCP, wrist);
    const middleExtended = middleTipDist > middleMCPDist * 1.2;

    const ringTipDist = distance(ringTip, wrist);
    const ringMCPDist = distance(ringMCP, wrist);
    const ringExtended = ringTipDist > ringMCPDist * 1.2;

    const pinkyTipDist = distance(pinkyTip, wrist);
    const pinkyMCPDist = distance(pinkyMCP, wrist);
    const pinkyExtended = pinkyTipDist > pinkyMCPDist * 1.2;

    // Thumb detection (different joint structure)
    const thumbTipDist = distance(thumbTip, wrist);
    const thumbMCPDist = distance(thumbMCP, wrist);
    const thumbExtended = thumbTipDist > thumbMCPDist * 1.3;

    const extendedFingers = [
        indexExtended,
        middleExtended,
        ringExtended,
        pinkyExtended
    ].filter(Boolean).length;

    // Detect gestures with improved logic
    // Rock: All fingers closed (fist) - no fingers extended or max 1
    if (extendedFingers <= 1 && !thumbExtended) {
        return 'rock';
    }

    // Scissors: Only index and middle fingers extended
    if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
        return 'scissors';
    }

    // Paper: All or most fingers extended (open hand) - at least 3 fingers
    if (extendedFingers >= 3) {
        return 'paper';
    }

    return 'none';
}

// Game logic
playButton.addEventListener('click', startGame);

async function startGame() {
    if (isPlaying) return;

    isPlaying = true;
    playButton.disabled = true;
    resultSection.classList.remove('active');
    winnerDisplay.textContent = '';
    winnerDisplay.className = 'winner-display';

    addLog('🎮 Game started! Show your gesture...');
    gameStatus.textContent = 'Get ready...';

    // Countdown
    for (let i = 3; i > 0; i--) {
        countdownDisplay.textContent = i;
        countdownDisplay.classList.add('active');
        gameStatus.textContent = `Show your gesture in ${i}...`;
        addLog(`⏱️ ${i}...`);
        await sleep(1000);
    }

    countdownDisplay.classList.remove('active');
    countdownDisplay.textContent = '📸';
    gameStatus.textContent = 'Capturing...';

    // Capture player's gesture
    playerChoice = currentGesture;

    if (playerChoice === 'none') {
        addLog('⚠️ No gesture detected! Please try again.');
        gameStatus.textContent = 'No gesture detected!';
        countdownDisplay.textContent = '';
        playButton.disabled = false;
        isPlaying = false;
        return;
    }

    addLog(`👤 You chose: ${gestureEmojis[playerChoice]} ${playerChoice.toUpperCase()}`);

    // Computer makes random choice
    await sleep(500);
    const choices = ['rock', 'paper', 'scissors'];
    computerChoice = choices[Math.floor(Math.random() * choices.length)];
    addLog(`🤖 Computer chose: ${gestureEmojis[computerChoice]} ${computerChoice.toUpperCase()}`);

    // Show results
    playerChoiceDisplay.textContent = gestureEmojis[playerChoice];
    computerChoiceDisplay.textContent = gestureEmojis[computerChoice];
    resultSection.classList.add('active');

    // Determine winner
    const result = determineWinner(playerChoice, computerChoice);

    await sleep(500);
    countdownDisplay.textContent = '';

    if (result === 'win') {
        winnerDisplay.textContent = '🎉 You Win!';
        winnerDisplay.classList.add('win');
        gameStatus.textContent = 'You won!';
        addLog('🏆 Result: YOU WIN! 🎉');
    } else if (result === 'lose') {
        winnerDisplay.textContent = '😢 You Lose!';
        winnerDisplay.classList.add('lose');
        gameStatus.textContent = 'You lost!';
        addLog('💔 Result: YOU LOSE!');
    } else {
        winnerDisplay.textContent = '🤝 It\'s a Tie!';
        winnerDisplay.classList.add('tie');
        gameStatus.textContent = 'It\'s a tie!';
        addLog('🤝 Result: TIE!');
    }

    addLog('---');

    // Re-enable play button
    await sleep(2000);
    playButton.disabled = false;
    isPlaying = false;
}

// Determine winner
function determineWinner(player, computer) {
    if (player === computer) return 'tie';

    if (
        (player === 'rock' && computer === 'scissors') ||
        (player === 'paper' && computer === 'rock') ||
        (player === 'scissors' && computer === 'paper')
    ) {
        return 'win';
    }

    return 'lose';
}

// Add log entry
function addLog(message) {
    const entry = document.createElement('p');
    entry.className = 'log-entry';
    entry.textContent = message;
    logContainer.insertBefore(entry, logContainer.firstChild);

    // Keep only last 20 entries
    while (logContainer.children.length > 20) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// Helper function for sleep
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Start the application when page loads
window.addEventListener('load', init);
