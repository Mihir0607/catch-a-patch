import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import './App.css';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';
const socket = io(SERVER_URL);

function App() {
  const [roomId, setRoomId] = useState('');
  const [currentRoom, setCurrentRoom] = useState('');
  const [scores, setScores] = useState({});
  const [activeHole, setActiveHole] = useState(null);

  useEffect(() => {
    socket.on('moleMove', (hole) => {
      setActiveHole(hole);
    });

    socket.on('updateScores', (newScores) => {
      setScores(newScores);
    });

    return () => {
      socket.off('moleMove');
      socket.off('updateScores');
    };
  }, []);

  const handleJoinRoom = () => {
    if (roomId.trim() !== '') {
      setCurrentRoom(roomId);
      socket.emit('joinRoom', roomId);
    }
  };

  const handleHit = (hole) => {
    if (currentRoom && activeHole === hole) {
      socket.emit('hit', currentRoom);
      setActiveHole(null); // Optimistically remove the mole
    }
  };

  return (
    <div className="container">
      <h1>Catch the Patch 🐹</h1>
      
      {!currentRoom ? (
        <div className="room-ui">
          <p>Join a room to play with friends!</p>
          <div className="room-input-group">
            <input 
              type="text" 
              placeholder="Enter Room ID" 
              value={roomId} 
              onChange={(e) => setRoomId(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
            />
            <button onClick={handleJoinRoom}>Join Room</button>
          </div>
        </div>
      ) : (
        <div className="game-info">
          <h2>Room: <span className="highlight">{currentRoom}</span></h2>
          <div className="scoreboard">
            <h3>Top Catchers:</h3>
            <ul>
              {Object.entries(scores)
                .sort(([, a], [, b]) => b - a)
                .map(([playerId, score]) => (
                <li key={playerId} className={playerId === socket.id ? 'current-player' : ''}>
                  <span className="player-name">{playerId === socket.id ? 'You' : `Player ${playerId.substring(0,4)}`}</span>
                  <span className="player-score">{score}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="game-board">
        {[1, 2, 3, 4, 5, 6].map((hole) => (
          <div key={hole} className="hole">
            {activeHole === hole && (
              <div 
                className="mole active" 
                onClick={() => handleHit(hole)}
              ></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
