import React, { useRef, useState } from "react";
import { Animated, Text as RNText, StyleSheet, TouchableOpacity, View } from "react-native";
import Svg, { G, Path, Text } from "react-native-svg";
import { useGameStore } from "../store/gameStore";

const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
};

const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "L", x, y, "Z"
  ].join(" ");
};

export default function SpinningWheel() {
  const { step, spin } = useGameStore();
  const rotation = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);

  const options =
    step === "race"
      ? [
          { label: "Humain", color: "#4CAF50" },
          { label: "Démon", color: "#F44336" },
        ]
      : step === "breathingStyle"
      ? [
          { label: "Eau", color: "#2196F3" },
          { label: "Feu", color: "#FF5722" },
          { label: "Tonnerre", color: "#FFEB3B" },
          { label: "Insecte", color: "#9C27B0" },
          { label: "Vent", color: "#8BC34A" },
        ]
      : [
          { label: "Sang", color: "#D32F2F" },
          { label: "Glace", color: "#03A9F4" },
          { label: "Ombre", color: "#212121" },
          { label: "Lame", color: "#9E9E9E" },
          { label: "Poison", color: "#4E342E" },
        ];

  const numSegments = options.length;
  const arcAngle = 360 / numSegments;
  const radius = 100;
  const center = radius;

  const handleSpin = () => {
    if (spinning) {
      console.log("Spin bloqué : animation en cours");
      return;
    }

    console.log("Début du spin, step actuel:", step);
    setSpinning(true);

    // 1. Générer un angle d'arrêt aléatoire
    const randomStopAngle = Math.random() * 360; // Angle aléatoire entre 0 et 360 degrés
    const finalRotation = 3 * 360 + randomStopAngle; // 3 tours complets + angle aléatoire

    // 2. Réinitialiser la rotation
    rotation.setValue(0);

    // 3. Lancer l'animation (toujours 2,5 secondes)
    Animated.timing(rotation, {
      toValue: finalRotation,
      duration: 2500, // Durée fixe pour une vitesse constante
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        console.warn("Animation interrompue");
        setSpinning(false);
        return;
      }

      // 4. Calculer le segment où la roue s'est arrêtée
      const normalizedAngle = randomStopAngle % 360; // Normaliser l'angle
      const resultIndex = Math.floor((360 - normalizedAngle) / arcAngle) % numSegments; // Trouver le segment sous le pointeur
      const resultLabel = options[resultIndex].label;
      console.log("Roue arrêtée, résultat:", resultLabel, "angle:", normalizedAngle);

      // 5. Mettre à jour le store avec le résultat
      const storeResult = spin(resultLabel);
      if (storeResult !== resultLabel) {
        console.warn("Forcer le résultat du store:", resultLabel);
        useGameStore.setState((state) => ({
          result: resultLabel,
          step: state.step === "race" ? (resultLabel === "Humain" ? "breathingStyle" : "demonArt") : state.step,
          history: [...state.history, `${state.step}: ${resultLabel}`],
        }));
      }

      setSpinning(false);
      console.log("Store mis à jour, nouveau step:", useGameStore.getState().step);
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.pointer} />

      <Animated.View
        style={{
          transform: [
            {
              rotate: rotation.interpolate({
                inputRange: [0, 360],
                outputRange: ["0deg", "360deg"],
              }),
            },
          ],
        }}
      >
        <Svg width={radius * 2} height={radius * 2}>
          <G origin={`${center}, ${center}`}>
            {options.map((opt, i) => {
              const startAngle = i * arcAngle;
              const endAngle = startAngle + arcAngle;
              const midAngle = startAngle + arcAngle / 2;

              const textPos = polarToCartesian(center, center, radius * 0.6, midAngle);

              return (
                <G key={i}>
                  <Path d={describeArc(center, center, radius, startAngle, endAngle)} fill={opt.color} />
                  <Text
                    x={textPos.x}
                    y={textPos.y}
                    fill="#fff"
                    fontSize="14"
                    fontWeight="bold"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                  >
                    {opt.label}
                  </Text>
                </G>
              );
            })}
          </G>
        </Svg>
      </Animated.View>

      <TouchableOpacity style={[styles.button, spinning && styles.buttonDisabled]} onPress={handleSpin} disabled={spinning}>
        <RNText style={styles.buttonText}>SPIN</RNText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginTop: 50 },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 20,
    borderStyle: "solid",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "black",
    position: "absolute",
    top: -10,
    zIndex: 1,
  },
  button: {
    marginTop: 30,
    padding: 15,
    backgroundColor: "#007AFF",
    borderRadius: 10,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});