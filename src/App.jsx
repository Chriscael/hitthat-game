import { useEffect, useRef, useState } from "react";
import {
  Clock3,
  Hammer,
  Pause,
  Play,
  RotateCcw,
  Square,
  Target,
  Trophy,
  X,
} from "lucide-react";

import "./App.css";
import Hole from "./Hole";

/*
 * =========================================================
 * GAME CONFIGURATION
 * =========================================================
 *
 * Keeping the main game values in one place makes the
 * game easier to configure and maintain.
 */

const GAME_DURATION = 60;
const HOLE_COUNT = 9;
const INITIAL_MOLE_POSITION = 4;
const MOLE_VISIBLE_DURATION = 1000;
const MOLE_MIN_DELAY = 500;
const MOLE_MAX_DELAY = 1500;

/*
 * =========================================================
 * APP COMPONENT
 * =========================================================
 */

function App() {
  /*
   * -------------------------------------------------------
   * GAME DATA
   * -------------------------------------------------------
   */

  // Creates the nine positions used by the 3x3 game board.
  const holes = Array.from({ length: HOLE_COUNT }, (_, index) => index);

  // References used to control the mole's timers.
  const moleTimeRef = useRef(null);
  const moleHideTimerRef = useRef(null);

  /*
   * -------------------------------------------------------
   * GAME STATE
   * -------------------------------------------------------
   */

  const [molePosition, setMolePosition] = useState(INITIAL_MOLE_POSITION);

  const [score, setScore] = useState(0);

  // Load the player's best score from localStorage.
  const [bestScore, setBestScore] = useState(() => {
    const savedBestScore = localStorage.getItem("bestScore");

    return savedBestScore ? Number(savedBestScore) : 0;
  });

  const [time, setTime] = useState(GAME_DURATION);

  const [gameStarted, setGameStarted] = useState(false);

  const [gamePaused, setGamePaused] = useState(false);

  const [gameOver, setGameOver] = useState(false);

  const [moleVisible, setMoleVisible] = useState(false);

  const [misses, setMisses] = useState(0);

  /*
   * -------------------------------------------------------
   * GAME RESET
   * -------------------------------------------------------
   *
   * Resets the statistics and visual state of the current
   * game without changing the player's best score.
   */

  function resetGameState() {
    setScore(0);
    setMisses(0);
    setTime(GAME_DURATION);

    setMolePosition(INITIAL_MOLE_POSITION);
    setMoleVisible(false);
  }

  /*
   * -------------------------------------------------------
   * GAME CONTROLS
   * -------------------------------------------------------
   */

  /**
   * Starts a new game.
   */
  function startGame() {
    resetGameState();

    setGameOver(false);
    setGamePaused(false);
    setGameStarted(true);
  }

  /**
   * Handles a click on a hole.
   *
   * A successful hit increases the score.
   * Clicking an empty hole increases the miss count.
   */
  function handleHit(isMole) {
    // Ignore clicks when the game is not currently active.
    if (!gameStarted || gamePaused || gameOver) {
      return;
    }

    if (isMole) {
      setScore((previousScore) => previousScore + 1);
      setMoleVisible(false);
    } else {
      setMisses((previousMisses) => previousMisses + 1);
    }
  }

  /**
   * Pauses the current game.
   */
  function pauseGame() {
    setGamePaused(true);
  }

  /**
   * Resumes a paused game.
   */
  function resumeGame() {
    setGamePaused(false);
  }

  /**
   * Stops the current game.
   *
   * Unlike Game Over, stopping the game does not display
   * the results modal.
   */
  function stopGame() {
    resetGameState();

    setGameStarted(false);
    setGamePaused(false);
    setGameOver(false);
  }

  /**
   * Closes the results modal.
   *
   * The best score is intentionally preserved.
   */
  function closeResults() {
    resetGameState();

    setGameOver(false);
  }

  /*
   * =========================================================
   * GAME TIMER
   * =========================================================
   *
   * The timer decreases once every second while the game
   * is active.
   */

  useEffect(() => {
    if (!gameStarted || gamePaused || gameOver) {
      return;
    }

    const timer = setTimeout(() => {
      setTime((previousTime) => {
        // Time has reached zero.
        if (previousTime <= 1) {
          // The game has ended.
          setGameStarted(false);
          setGamePaused(false);
          setGameOver(true);
          setMoleVisible(false);

          // Check whether the current score is a new best score.
          setBestScore((previousBestScore) => {
            if (score > previousBestScore) {
              localStorage.setItem("bestScore", String(score));

              return score;
            }

            return previousBestScore;
          });

          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    // Clean up the timer before creating the next one.
    return () => {
      clearTimeout(timer);
    };
  }, [gameStarted, gamePaused, gameOver, time, score]);

  /*
   * =========================================================
   * MOLE MOVEMENT
   * =========================================================
   *
   * The mole appears in a random hole after a random delay,
   * stays visible for one second, then disappears and
   * moves again.
   */

  useEffect(() => {
    if (!gameStarted || gamePaused || gameOver) {
      return;
    }

    function moveMoleAfterDelay() {
      // Generate a random delay between 500ms and 1500ms.
      const delay =
        Math.random() * (MOLE_MAX_DELAY - MOLE_MIN_DELAY) + MOLE_MIN_DELAY;

      moleTimeRef.current = setTimeout(() => {
        // Select one of the nine holes randomly.
        const randomPosition = Math.floor(Math.random() * HOLE_COUNT);

        setMolePosition(randomPosition);
        setMoleVisible(true);

        // Hide the mole after one second.
        moleHideTimerRef.current = setTimeout(() => {
          setMoleVisible(false);
        }, MOLE_VISIBLE_DURATION);

        // Schedule the next mole.
        moveMoleAfterDelay();
      }, delay);
    }

    moveMoleAfterDelay();

    // Clean up both timers when the game pauses, ends,
    // stops, or the component is unmounted.
    return () => {
      clearTimeout(moleTimeRef.current);
      clearTimeout(moleHideTimerRef.current);
    };
  }, [gameStarted, gamePaused, gameOver]);

  /*
   * =========================================================
   * CALCULATED GAME RESULTS
   * =========================================================
   *
   * These values are derived from the current score and
   * misses, so they do not need their own state.
   */

  const totalAttempts = score + misses;

  const accuracy =
    totalAttempts > 0 ? Math.round((score / totalAttempts) * 100) : 0;

  let performance = "Needs Improvement";

  if (accuracy >= 90) {
    performance = "Excellent";
  } else if (accuracy >= 75) {
    performance = "Good";
  } else if (accuracy >= 60) {
    performance = "Fair";
  }

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <main className="game">
      {/* ================= HEADER ================= */}

      <header className="game-header">
        <div className="game-title">
          <div className="title-icon">
            <Hammer size={26} strokeWidth={2.5} />
          </div>

          <h1>Hit That!</h1>
        </div>

        <p>Hit the mole as fast as you can!</p>
      </header>

      {/* ================= GAME INFORMATION ================= */}

      <section className="game-info" aria-label="Game statistics">
        <div className="info-card">
          <div className="info-label">
            <Trophy size={18} />
            <span>Score</span>
          </div>

          <strong>{score}</strong>
        </div>

        <div className="info-card">
          <div className="info-label">
            <Clock3 size={18} />
            <span>Time</span>
          </div>

          <strong>
            {time}
            <small>s</small>
          </strong>
        </div>

        <div className="info-card">
          <div className="info-label">
            <Target size={18} />
            <span>Misses</span>
          </div>

          <strong>{misses}</strong>
        </div>
      </section>

      {/* ================= GAME BOARD ================= */}

      <section className="game-board" aria-label="Whack-a-mole game board">
        {holes.map((position) => (
          <Hole
            key={position}
            isMole={
              gameStarted &&
              !gamePaused &&
              !gameOver &&
              moleVisible &&
              position === molePosition
            }
            onHit={handleHit}
          />
        ))}
      </section>

      {/* ================= GAME CONTROLS ================= */}

      {!gameOver && (
        <div className="game-controls">
          {!gameStarted ? (
            <button className="start-button" onClick={startGame}>
              <Play size={20} fill="currentColor" />
              <span>START GAME</span>
            </button>
          ) : (
            <>
              <button
                className="pause-button"
                onClick={gamePaused ? resumeGame : pauseGame}
              >
                {gamePaused ? (
                  <>
                    <Play size={20} fill="currentColor" />
                    <span>RESUME</span>
                  </>
                ) : (
                  <>
                    <Pause size={20} fill="currentColor" />
                    <span>PAUSE</span>
                  </>
                )}
              </button>

              <button className="stop-button" onClick={stopGame}>
                <Square size={18} fill="currentColor" />
                <span>STOP GAME</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* ================= GAME OVER MODAL ================= */}

      {gameOver && (
        <div
          className="game-over-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-over-title"
        >
          <section className="game-results">
            {/* Modal header */}

            <div className="results-header">
              <h2 id="game-over-title">GAME OVER</h2>

              <button
                className="modal-close-icon"
                onClick={closeResults}
                aria-label="Close results"
              >
                <X size={22} />
              </button>
            </div>

            <p className="results-subtitle">Here's how you performed</p>

            {/* Final score */}

            <div className="final-score">
              <span>FINAL SCORE</span>
              <strong>{score}</strong>
            </div>

            {/* Best score */}

            <div className="best-score">
              <span>BEST SCORE</span>
              <strong>{bestScore}</strong>
            </div>

            {/* Additional statistics */}

            <div className="results-stats">
              <div className="result-stat">
                <span>Misses</span>
                <strong>{misses}</strong>
              </div>

              <div className="result-stat">
                <span>Accuracy</span>
                <strong>{accuracy}%</strong>
              </div>
            </div>

            {/* Performance evaluation */}

            <div className="performance">
              <span>PERFORMANCE</span>
              <strong>{performance}</strong>
            </div>

            {/* Modal actions */}

            <div className="results-actions">
              <button className="start-button" onClick={startGame}>
                <RotateCcw size={20} />
                <span>START NEW GAME</span>
              </button>

              <button className="close-button" onClick={closeResults}>
                <X size={20} />
                <span>CLOSE</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
