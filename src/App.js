import React from "react";
import StringPatternVisualizer from "./components/StringPatternVisualizer";
import "./App.css";

function App() {
  return (
    <div className="App">
      <h1 className="app-title">🔍 String Pattern Search Visualizer</h1>
      <p className="subtitle">See how pattern matching works step-by-step!</p>
      <StringPatternVisualizer />
    </div>
  );
}

export default App;
