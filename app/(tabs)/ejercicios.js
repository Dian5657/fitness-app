import { StyleSheet, Text, View } from "react-native";

export default function EjerciciosScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ejercicios</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111827",
  },
});
