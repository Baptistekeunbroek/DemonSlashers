// app/main/home.tsx
import React from 'react';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import Wheel from '../../components/Wheel';
import { useGameStore } from '../../store/gameStore';

export default function HomeScreen() {
  const { reset, history } = useGameStore();

  return (
    <View style={styles.container}>
      <Wheel />
      <FlatList
        data={history}
        renderItem={({ item }) => <Text style={styles.historyText}>{item}</Text>}
        keyExtractor={(item, index) => index.toString()}
      />
      <Button title="Réinitialiser" onPress={reset} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 50 },
  historyText: { marginTop: 10, fontSize: 16 },
});
