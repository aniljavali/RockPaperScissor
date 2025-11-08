# Rock Paper Scissors - Hand Gesture Game

A web-based Rock Paper Scissors game that uses hand gesture recognition to detect player moves through the webcam!

## Features

- **Hand Gesture Recognition**: Uses TensorFlow.js and MediaPipe Hands to detect hand gestures in real-time
- **Live Webcam Feed**: See yourself and your hand gestures as you play
- **Visual Feedback**: Hand landmarks are drawn on the screen showing detected hand positions
- **3-Second Countdown**: Get ready and show your gesture before the time runs out
- **Random Computer Opponent**: Play against the computer with randomized choices
- **Game Log**: Track all game events with emoji-enhanced log entries
- **Responsive Design**: Works on desktop and mobile devices

## How to Play

1. Open `index.html` in a modern web browser (Chrome, Firefox, Edge recommended)
2. Allow webcam access when prompted
3. Wait for the hand detection model to load
4. Show your hand to the camera to test gesture detection:
   - **✊ Rock**: Make a fist with all fingers closed
   - **🖐️ Paper**: Open hand with all fingers spread
   - **✌️ Scissors**: Show two fingers (peace sign or victory sign)
5. Click the "Play" button to start a game
6. You have 3 seconds to show your gesture
7. The computer will randomly choose its gesture
8. The winner is determined and displayed!

## Gesture Detection

The game uses MediaPipe Hands for accurate hand tracking and custom logic to determine gestures:

- **Rock**: Detected when all fingers are closed (fist)
- **Paper**: Detected when 3 or more fingers are extended
- **Scissors**: Detected when only index and middle fingers are extended

## Technical Details

### Technologies Used

- **HTML5**: Structure and video element for webcam
- **CSS3**: Styling and animations
- **JavaScript (ES6+)**: Game logic and gesture detection
- **TensorFlow.js**: Machine learning framework
- **MediaPipe Hands**: Hand landmark detection model

### Browser Requirements

- Modern browser with WebRTC support (Chrome 60+, Firefox 55+, Edge 79+)
- Webcam access
- JavaScript enabled
- Stable internet connection (for loading ML models)

### Files

- `index.html`: Main HTML structure
- `styles.css`: Styling and layout
- `game.js`: Game logic and hand gesture detection

## Game Rules

- Rock beats Scissors
- Scissors beats Paper
- Paper beats Rock
- Same gesture = Tie

## Troubleshooting

**Webcam not working?**
- Make sure you granted camera permissions
- Check if another application is using the camera
- Try refreshing the page

**Gestures not detected?**
- Ensure good lighting
- Keep your hand clearly visible in the frame
- Try adjusting the distance from the camera
- Make clear, distinct gestures

**Model loading slowly?**
- Check your internet connection
- The model needs to download on first load (about 5-10 MB)
- Subsequent loads will be faster due to caching

## Development

To run locally:
1. Clone the repository
2. Open `index.html` in a web browser
3. No build process or dependencies required!

Note: Some browsers require HTTPS for webcam access. If testing locally, you may need to:
- Use `localhost`
- Set up a local HTTPS server
- Use browser flags to allow camera on insecure origins (for development only)

## Future Enhancements

- Score tracking across multiple rounds
- Difficulty levels (predictable vs random computer)
- Multiplayer mode
- Custom gesture training
- Mobile app version
- Sound effects and background music

## License

MIT License - Feel free to use and modify!

---

Made with TensorFlow.js and MediaPipe Hands
