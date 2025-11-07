import React, { useState, useEffect } from "react";
import "./App.css";

// 🎂 Normal flame frames
import Frame1 from "./images/cake1.png";
import Frame2 from "./images/cake2.png";
import Frame3 from "./images/cake3.png";

// 💨 Candle-off frames
import CandleOff1 from "./images/cake_off1.png";
import CandleOff2 from "./images/cake_off2.png";
import CandleOff3 from "./images/cake_off3.png";

function App() {
  const normalFrames = [Frame1, Frame2, Frame3];
  const offFrames = [CandleOff1, CandleOff2, CandleOff3];

  const [currentFrame, setCurrentFrame] = useState(0);
  const [isBlown, setIsBlown] = useState(false);

  // 🎞️ Frame loop for both normal & off modes
  useEffect(() => {
    const frames = isBlown ? offFrames : normalFrames;
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % frames.length);
    }, 500); // Change speed here if needed
    return () => clearInterval(interval);
  }, [isBlown]);

  // 🎤 Microphone detection
  useEffect(() => {
    let audioContext, analyser, dataArray;

    async function setupMic() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        dataArray = new Uint8Array(analyser.frequencyBinCount);

        function detectBlow() {
          analyser.getByteFrequencyData(dataArray);
          const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;

          // 💨 Adjust sensitivity threshold here
          if (volume > 30 && !isBlown) {
            console.log("💨 Blow detected! Volume:", volume);
            setIsBlown(true);
          }

          requestAnimationFrame(detectBlow);
        }

        detectBlow();
      } catch (err) {
        console.error("Mic access error:", err);
      }
    }

    setupMic();

    return () => {
      if (audioContext) audioContext.close();
    };
  }, [isBlown]);

  return (
    <div className="App">
      <h1>🎂 Happy Birthday, Virat Kohli!</h1>
      <p>🎤 Blow near the mic to put out the candle!</p>

      <img
        src={isBlown ? offFrames[currentFrame % offFrames.length] : normalFrames[currentFrame]}
        alt="Candle animation"
        width="320"
        style={{
          borderRadius: "12px",
          boxShadow: "0 0 25px rgba(0,0,0,0.4)",
          transition: "all 0.01s ease-in-out",
        }}
      />

      {isBlown && <h2>🔥 Candle is off! 🎉</h2>}
    </div>
  );
}

export default App;
