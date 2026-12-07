import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ejercicios from "../../components/Ejercicios";

export default function EjerciciosScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.title}>Ejercicios</Text>
      <Ejercicios />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111827",
    padding: 16,
  },
});