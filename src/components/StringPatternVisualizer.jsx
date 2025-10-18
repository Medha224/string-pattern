import React, { useState, useEffect } from "react";
import "./StringPatternVisualizer.css";

const StringPatternVisualizer = () => {
  const [text, setText] = useState("ABABDABACDABABCABAB");
  const [pattern, setPattern] = useState("ABABCABAB");
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const visualizeNaive = () => {
    const result = [];
    let n = text.length;
    let m = pattern.length;

    for (let i = 0; i <= n - m; i++) {
      let j;
      for (j = 0; j < m; j++) {
        result.push({
          textIndex: i + j,
          patternIndex: j,
          match: text[i + j] === pattern[j],
          message: text[i + j] === pattern[j]
            ? `✔ Match at position ${i + j}`
            : `❌ Mismatch at position ${i + j}`,
        });
        if (text[i + j] !== pattern[j]) break;
      }
      if (j === m) {
        result.push({
          textIndex: i,
          message: `🎯 Pattern found at index ${i}`,
        });
      }
    }

    setSteps(result);
    setCurrentStep(0);
    setIsRunning(true);
  };

  useEffect(() => {
    let timer;
    if (isRunning && currentStep < steps.length) {
      timer = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
      }, 600);
    }
    return () => clearTimeout(timer);
  }, [isRunning, currentStep, steps]);

  return (
    <div className="visualizer-container">
      <div className="input-section">
        <label>Text: </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <label>Pattern: </label>
        <input
          type="text"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
        />
        <button onClick={visualizeNaive}>Start Visualization</button>
      </div>

      <div className="visualization">
        <div className="text-display">
          {text.split("").map((char, i) => {
            const step = steps[currentStep];
            let className = "char-box";
            if (step && step.textIndex === i) {
              className += step.match ? " match" : " mismatch";
            }
            return (
              <span key={i} className={className}>
                {char}
              </span>
            );
          })}
        </div>

        <div className="pattern-display">
          {pattern.split("").map((char, i) => (
            <span key={i} className="char-box pattern">
              {char}
            </span>
          ))}
        </div>
      </div>

      <div className="log-section">
        {steps.slice(0, currentStep).map((s, i) => (
          <p key={i} className="log-message">
            {s.message}
          </p>
        ))}
      </div>
    </div>
  );
};

export default StringPatternVisualizer;
