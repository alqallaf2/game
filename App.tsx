import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
} from "react-native";
import React, { useState, useRef } from "react";

export default function App() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<"playing" | "ended">("playing");
  const [activeMoles, setActiveMoles] = useState<number[]>([]);

  const scoreScale = useRef(new Animated.Value(1)).current;

  // Timer countdown
  React.useEffect(() => {
    if (gameState === "playing" && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameState === "playing") {
      setGameState("ended");
    }
  }, [timeLeft, gameState]);

  // Spawn moles randomly
  React.useEffect(() => {
    if (gameState !== "playing") return;

    const spawnInterval = setInterval(() => {
      const randomHole = Math.floor(Math.random() * 9);
      setActiveMoles((prev: number[]) => [...prev, randomHole]);

      // Remove mole after 2 seconds
      setTimeout(() => {
        setActiveMoles((prev: number[]) =>
          prev.filter((hole: number) => hole !== randomHole)
        );
      }, 2000);
    }, 1000);

    return () => clearInterval(spawnInterval);
  }, [gameState]);

  // Animate score growth
  const handleScore = () => {
    setScore((prev: number) => prev + 1);

    Animated.sequence([
      Animated.spring(scoreScale, {
        toValue: 1.3,
        useNativeDriver: true,
        tension: 100,
        friction: 7,
      }),
      Animated.spring(scoreScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 7,
      }),
    ]).start();
  };

  const handleMoleHit = (holeIndex: number) => {
    if (activeMoles.includes(holeIndex)) {
      setActiveMoles((prev: number[]) =>
        prev.filter((hole: number) => hole !== holeIndex)
      );
      handleScore();
    }
  };

  const restartGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameState("playing");
    setActiveMoles([]);
  };

  // Game end screen
  if (gameState === "ended") {
    return (
      <View style={styles.container}>
        <Text style={styles.gameOverText}>Game Over!</Text>
        <Text style={styles.finalScore}>{score}</Text>
        <TouchableOpacity style={styles.restartButton} onPress={restartGame}>
          <Text style={styles.restartButtonText}>Play Again</Text>
        </TouchableOpacity>
        <StatusBar style="auto" />
      </View>
    );
  }

  // Game screen
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.timer}>Time: {timeLeft}s</Text>
        <Animated.Text
          style={[styles.score, { transform: [{ scale: scoreScale }] }]}
        >
          Score: {score}
        </Animated.Text>
      </View>

      <View style={styles.grid}>
        {Array.from({ length: 9 }).map((_, index) => (
          <TouchableOpacity
            key={index}
            style={styles.hole}
            onPress={() => handleMoleHit(index)}
          >
            {activeMoles.includes(index) ? (
              <View style={styles.mole}>
                <Text style={styles.moleEmoji}>🥑</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#8B7355",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    position: "absolute",
    top: 60,
    width: "100%",
    alignItems: "center",
  },
  timer: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 10,
  },
  score: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#90EE90",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 300,
    height: 300,
    marginTop: 100,
  },
  hole: {
    width: 90,
    height: 90,
    margin: 5,
    backgroundColor: "#654321",
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#3a2818",
  },
  mole: {
    width: 70,
    height: 70,
    backgroundColor: "#90EE90",
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
  },
  moleEmoji: {
    fontSize: 40,
  },
  gameOverText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 40,
  },
  finalScore: {
    fontSize: 96,
    fontWeight: "bold",
    color: "#90EE90",
    marginBottom: 40,
  },
  restartButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
  },
  restartButtonText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
  },
});
