import "./styles.css";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"];

function App() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [roomData, setRoomData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [joined, setJoined] = useState(false); // ✅ new state

  // ✅ Create Room
  const createRoom = () => {
    if (!question.trim() || options.some((o) => !o.trim())) {
      alert("Please fill the question and all 4 options.");
      return;
    }

    axios
      .post("https://live-polling-app-6tl6.onrender.com/create", { question, options })
      .then((res) => {
        setRoomCode(res.data.code);
        alert(`Room Created Successfully! Code: ${res.data.code}`);
      })
      .catch(() => alert("Server error! Start backend first."));
  };

  // ✅ Join Room
  const joinRoom = () => {
    if (!joinCode.trim()) return alert("Enter valid Room Code.");

    axios
      .get(`https://live-polling-app-6tl6.onrender.com/room/${joinCode}`)
      .then((res) => {
        setRoomData(res.data);
        setJoined(true); // ✅ mark joined only after button click
      })
      .catch(() => alert("Invalid Room Code"));
  };

  // ✅ Vote once
  const vote = () => {
    if (localStorage.getItem(`voted_${joinCode}`))
      return alert("You already voted!");
    if (selected === null) return alert("Select an option before voting.");

    axios
      .post(`https://live-polling-app-6tl6.onrender.com/room/${joinCode}/vote`, {
        answer: selected,
      })
      .then((res) => {
        localStorage.setItem(`voted_${joinCode}`, "true");
        setRoomData(res.data);
      })
      .catch(() => alert("Server error while voting!"));
  };

  // ✅ Auto refresh results only after joined
  useEffect(() => {
    if (!joined || !joinCode) return;

    const interval = setInterval(() => {
      axios
        .get(`https://live-polling-app-6tl6.onrender.com/room/${joinCode}`)
        .then((res) => setRoomData(res.data))
        .catch(() => {});
    }, 1000);

    return () => clearInterval(interval);
  }, [joined, joinCode]);

  // ✅ Chart data
  const getChartData = () => {
    if (!roomData?.votes) return [];
    const total = roomData.votes.reduce((a, b) => a + b, 0);
    return roomData.options.map((opt, i) => ({
      name: opt,
      value: total > 0 ? Math.round((roomData.votes[i] / total) * 100) : 0,
    }));
  };

  return (
    <div className="app-container">
      <h1 className="main-title">🎯 Live Polling App</h1>

      {/* ✅ Create Room */}
      <div className="section-box">
        <h2 className="section-title">Create Quiz Room</h2>

        <input
          className="input-box"
          placeholder="Enter Question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        {options.map((opt, i) => (
          <input
            key={i}
            className="input-box"
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => {
              const newOpts = [...options];
              newOpts[i] = e.target.value;
              setOptions(newOpts);
            }}
          />
        ))}

        <button className="btn-blue" onClick={createRoom}>
          Create Room
        </button>

        {roomCode && <p className="room-code">Room Code: {roomCode}</p>}
      </div>

      {/* ✅ Join Room */}
      <div className="section-box">
        <h2 className="section-title">Join Quiz Room</h2>

        <div style={{ display: "flex", gap: "10px" }}>
          <input
            className="input-box"
            placeholder="Enter Room Code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          />
          <button className="btn-green" onClick={joinRoom}>
            Join
          </button>
        </div>
      </div>

      {/* ✅ Poll Display */}
      {joined && roomData && (
        <div className="section-box">
          <h2 className="question-title">{roomData.question}</h2>

          {roomData.options.map((opt, i) => (
            <label key={i} className="option-line">
              <input
                type="radio"
                name="option"
                onChange={() => setSelected(i)}
                disabled={localStorage.getItem(`voted_${joinCode}`) ? true : false}
              />
              {opt}
            </label>
          ))}

          <button
            className="btn-blue"
            onClick={vote}
            disabled={localStorage.getItem(`voted_${joinCode}`) ? true : false}
          >
            Vote
          </button>

          {/* ✅ Results */}
          {localStorage.getItem(`voted_${joinCode}`) && (
            <div className="result-container">
              <h3 className="section-title">Live Results</h3>

              <PieChart width={300} height={300}>
                <Pie
                  data={getChartData()}
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  dataKey="value"
                  label
                >
                  {getChartData().map((entry, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
