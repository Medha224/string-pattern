import React, { useState, useEffect, useRef } from 'react';

export default function FiniteAutomataVisualizer() {
  const [text, setText] = useState('ababababb'); // default text
  const [pattern, setPattern] = useState('abb');  // default pattern
  const [transitions, setTransitions] = useState([]);
  const [states, setStates] = useState([]);
  const [currentState, setCurrentState] = useState('q0');
  const [step, setStep] = useState(0);
  const [log, setLog] = useState([]);
  const [matches, setMatches] = useState([]);
  const [running, setRunning] = useState(false);
  const [activeTransition, setActiveTransition] = useState({ from: '', to: '', char: '' });
  const intervalRef = useRef(null);

  const spacing = 120;
  const uniqueChars = [...new Set(pattern.split(''))];
  const diagramWidth = Math.max(states.length * spacing + 100, 600);

  // Automatically rebuild automaton when pattern changes
  useEffect(() => buildAutomaton(), [pattern]);

  useEffect(() => {
    if (running) intervalRef.current = setInterval(() => processNextChar(), 800);
    else clearInterval(intervalRef.current);
    return () => clearInterval(intervalRef.current);
  }, [running, currentState, step]);

  function buildAutomaton() {
    if (!pattern) return;
    const m = pattern.length;
    const statesArr = Array.from({ length: m + 1 }, (_, i) => `q${i}`);

    const trans = statesArr.map((s, i) => {
      const row = { state: s };
      uniqueChars.forEach((ch) => {
        let next = 0;
        const prefix = pattern.substring(0, i) + ch;
        for (let k = Math.min(m, prefix.length); k > 0; k--) {
          if (pattern.substring(0, k) === prefix.substring(prefix.length - k)) {
            next = k;
            break;
          }
        }
        row[ch] = `q${next}`;
      });
      return row;
    });

    setTransitions(trans);
    setStates(statesArr);
    setCurrentState('q0');
    setStep(0);
    setLog([]);
    setMatches([]);
    setRunning(false);
    setActiveTransition({ from: '', to: '', char: '' });
  }

  function processNextChar() {
    if (step >= text.length) {
      setRunning(false);
      setActiveTransition({ from: '', to: '', char: '' });
      return;
    }

    const ch = text[step];
    const stateObj = transitions.find((t) => t.state === currentState);
    if (!stateObj || !stateObj[ch]) return;

    const nextState = stateObj[ch];
    setActiveTransition({ from: currentState, to: nextState, char: ch });

    const newLog = [...log, `Step ${step + 1}: '${ch}' → ${currentState} → ${nextState}`];

    if (nextState === `q${pattern.length}`) {
      newLog.push(`Pattern found ending at index ${step}`);
      setMatches([...matches, step - pattern.length + 1]);
    }

    setCurrentState(nextState);
    setLog(newLog);
    setStep(step + 1);
  }

  function reset() {
    buildAutomaton();
  }

  const getStatePosition = (index) => ({ x: 80 + index * spacing, y: 120 });

  const getArrowPath = (fromPos, toPos) => {
    if (fromPos.x === toPos.x && fromPos.y === toPos.y) {
      return `M${fromPos.x},${fromPos.y - 30} C${fromPos.x + 20},${fromPos.y - 60} ${fromPos.x + 40},${fromPos.y - 60} ${fromPos.x},${fromPos.y - 30}`;
    } else if (toPos.x < fromPos.x) {
      const midX = (fromPos.x + toPos.x) / 2;
      const midY = fromPos.y + 70;
      return `M${fromPos.x},${fromPos.y} C${midX},${midY} ${midX},${midY} ${toPos.x},${toPos.y}`;
    } else {
      return `M${fromPos.x},${fromPos.y} L${toPos.x},${toPos.y}`;
    }
  };

  return (
    <div style={{ background: '#0f1126', color: '#fff', minHeight: '100vh', padding: '2rem', fontFamily: 'Poppins, sans-serif' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem', padding: '1rem', background: '#1b1e3d', borderRadius: '12px' }}>
        <h1 style={{ color: '#6c5ce7', fontWeight: 'bold', fontSize: '2rem', margin: 0 }}>String Pattern Search Visualizer</h1>
        <p style={{ color: '#fff', fontSize: '1rem', marginTop: '0.5rem' }}>
          Visualize how KMP algorithm finds patterns — step by step, like a Finite Automaton.
        </p>
      </div>

      {/* Inputs */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="textInput" style={{ marginBottom: '0.25rem' }}>Text:</label>
          <input id="textInput" value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text" style={{ padding: '0.5rem', borderRadius: '8px', width: '250px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="patternInput" style={{ marginBottom: '0.25rem' }}>Pattern:</label>
          <input id="patternInput" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Enter pattern" style={{ padding: '0.5rem', borderRadius: '8px', width: '250px' }} />
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <button onClick={() => setRunning(true)} style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#0984e3', color: 'white' }}>Start</button>
        <button onClick={() => setRunning(false)} style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#fdcb6e', color: 'black' }}>Pause</button>
        <button onClick={reset} style={{ padding: '0.5rem 1rem', borderRadius: '8px', background: '#d63031', color: 'white' }}>Reset</button>
      </div>

      {/* Visualization + search progress */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        {/* Left: animated diagram + table */}
        <div style={{ flex: 1, minWidth: '500px' }}>
          {/* Animated Diagram */}
          <div style={{ padding: '1rem', borderRadius: '12px', background: '#1b1e3d', overflowX: 'auto', marginBottom: '1rem' }}>
            <h2>State Diagram </h2>
            <svg width={diagramWidth} height="250">
              <defs>
                <marker id="arrow" markerWidth="10" markerHeight="10" refX="10" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L9,3 z" fill="#00ff00" />
                </marker>
              </defs>

              {states[0] && <text x={80 - 15} y={80} fill="#00ff00" fontWeight="bold">Start</text>}

              {states.map((s, i) => {
                const { x, y } = { x: 80 + i * spacing, y: 120 };
                return (
                  <g key={s} transform={`translate(${x}, ${y})`}>
                    <circle r="30" fill={currentState === s ? '#6c5ce7' : '#2d2f4c'} stroke={s === `q${pattern.length}` ? '#00cec9' : 'white'} strokeWidth={s === `q${pattern.length}` ? 4 : 2} />
                    <text x="-10" y="5" fill="white">{s}</text>
                  </g>
                );
              })}

              {activeTransition.from && (() => {
                const fromIndex = states.indexOf(activeTransition.from);
                const toIndex = states.indexOf(activeTransition.to);
                if (fromIndex === -1 || toIndex === -1) return null;

                const fromPos = { x: 80 + fromIndex * spacing, y: 120 };
                const toPos = { x: 80 + toIndex * spacing, y: 120 };
                const pathD = getArrowPath(fromPos, toPos);

                return (
                  <g>
                    <path d={pathD} stroke="#00ff00" strokeWidth={3} fill="transparent" markerEnd="url(#arrow)" />
                    <text x={(fromPos.x + toPos.x)/2} y={toIndex >= fromIndex ? fromPos.y - 15 : fromPos.y + 55} fill="#00ff00">{activeTransition.char}</text>
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* Transition Table */}
          <div style={{ padding: '1rem', borderRadius: '12px', background: '#1b1e3d', overflowX: 'auto' }}>
            <h2>Transition Table</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
              <thead>
                <tr>
                  <th>State</th>
                  {uniqueChars.map((ch) => <th key={ch}>{ch}</th>)}
                </tr>
              </thead>
              <tbody>
                {transitions.map((row, i) => (
                  <tr key={i} style={{ background: currentState === row.state ? '#4b4b7a' : 'transparent' }}>
                    <td>{row.state}{row.state === `q${pattern.length}` ? ' (Accept)' : ''}</td>
                    {uniqueChars.map((ch) => <td key={ch}>{row[ch]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: search progress + final diagram */}
        <div style={{ flex: 1, minWidth: '400px' }}>
          <div style={{ marginBottom: '1rem', background: '#1b1e3d', borderRadius: '12px', padding: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
            <h3>Search Progress</h3>
            <p>Current character: <strong>{text[step] || '-'}</strong></p>
            <div>{log.map((l, i) => <p key={i}>{l}</p>)}</div>
            {matches.length > 0 && <p style={{ color: '#00cec9' }}>Pattern found at indices: {matches.join(', ')}</p>}
          </div>

          <div style={{ padding: '1rem', borderRadius: '12px', background: '#1b1e3d', overflowX: 'auto' }}>
            <h3>Final Automaton</h3>
            <svg width={diagramWidth} height="300">
              <defs>
                <marker id="arrowFinal" markerWidth="10" markerHeight="10" refX="10" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L9,3 z" fill="#f1c40f" />
                </marker>
              </defs>

              {states[0] && <text x={80 - 15} y={80} fill="#00ff00" fontWeight="bold">Start</text>}

              {states.map((s, i) => {
                const { x, y } = { x: 80 + i * spacing, y: 120 };
                return (
                  <g key={s} transform={`translate(${x}, ${y})`}>
                    <circle r="30" fill="#2d2f4c" stroke={s === `q${pattern.length}` ? '#00cec9' : 'white'} strokeWidth={s === `q${pattern.length}` ? 4 : 2} />
                    <text x="-10" y="5" fill="white">{s}</text>
                  </g>
                );
              })}

              {transitions.map((row, i) => {
                const fromPos = { x: 80 + i * spacing, y: 120 };
                return uniqueChars.map((ch) => {
                  const toState = row[ch];
                  const toIndex = states.indexOf(toState);
                  const toPos = { x: 80 + toIndex * spacing, y: 120 };
                  const pathD = getArrowPath(fromPos, toPos);
                  return (
                    <g key={row.state + ch}>
                      <path d={pathD} stroke="#f1c40f" strokeWidth={2} fill="transparent" markerEnd="url(#arrowFinal)" />
                      <text x={(fromPos.x + toPos.x)/2} y={toIndex >= i ? fromPos.y - 15 : fromPos.y + 55} fill="#f1c40f">{ch}</text>
                    </g>
                  );
                });
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
