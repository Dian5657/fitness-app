import { useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const GRUPOS = ["Todos", "Pecho", "Espalda", "Pierna", "Hombro", "Brazo", "Core"];

const EJERCICIOS_DATA = [
  {
    id: "1",
    nombre: "Press de banca",
    grupo: "Pecho",
    equipo: "Barra",
    nivel: "Intermedio",
  },
  {
    id: "2",
    nombre: "Press inclinado con mancuernas",
    grupo: "Pecho",
    equipo: "Mancuernas",
    nivel: "Intermedio",
  },
  {
    id: "3",
    nombre: "Dominadas",
    grupo: "Espalda",
    equipo: "Peso corporal",
    nivel: "Intermedio",
  },
  {
    id: "4",
    nombre: "Remo con barra",
    grupo: "Espalda",
    equipo: "Barra",
    nivel: "Intermedio",
  },
  {
    id: "5",
    nombre: "Sentadilla libre",
    grupo: "Pierna",
    equipo: "Barra",
    nivel: "Avanzado",
  },
  {
    id: "6",
    nombre: "Peso muerto rumano",
    grupo: "Pierna",
    equipo: "Barra",
    nivel: "Intermedio",
  },
  {
    id: "7",
    nombre: "Press militar",
    grupo: "Hombro",
    equipo: "Barra",
    nivel: "Intermedio",
  },
  {
    id: "8",
    nombre: "Elevaciones laterales",
    grupo: "Hombro",
    equipo: "Mancuernas",
    nivel: "Principiante",
  },
  {
    id: "9",
    nombre: "Curl de bíceps con barra",
    grupo: "Brazo",
    equipo: "Barra",
    nivel: "Principiante",
  },
  {
    id: "10",
    nombre: "Fondos en paralelas",
    grupo: "Brazo",
    equipo: "Peso corporal",
    nivel: "Intermedio",
  },
  {
    id: "11",
    nombre: "Plancha abdominal",
    grupo: "Core",
    equipo: "Peso corporal",
    nivel: "Principiante",
  },
  {
    id: "12",
    nombre: "Elevación de piernas colgado",
    grupo: "Core",
    equipo: "Peso corporal",
    nivel: "Intermedio",
  },
];

export default function Ejercicios() {
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("Todos");

  const query = search.trim().toLowerCase();
  const filteredExercises = EJERCICIOS_DATA.filter((item) => {
    const matchesGroup =
      selectedGroup === "Todos" || item.grupo === selectedGroup;
    const matchesQuery =
      !query ||
      item.nombre.toLowerCase().includes(query) ||
      item.grupo.toLowerCase().includes(query) ||
      item.equipo.toLowerCase().includes(query);
    return matchesGroup && matchesQuery;
  });

  return (
    <FlatList
      data={filteredExercises}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <View style={styles.header}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar ejercicio, grupo o equipo..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {GRUPOS.map((grupo) => {
              const active = selectedGroup === grupo;
              return (
                <Pressable
                  key={grupo}
                  style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                  ]}
                  onPress={() => setSelectedGroup(grupo)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {grupo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.resultsCount}>
            {filteredExercises.length} ejercicios
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{item.nombre}</Text>
            <View style={styles.groupBadge}>
              <Text style={styles.groupBadgeText}>{item.grupo}</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>Equipo: {item.equipo}</Text>
            <Text style={styles.metaText}>Nivel: {item.nivel}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            No se encontraron ejercicios con ese filtro.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  header: {
    gap: 12,
    marginBottom: 4,
  },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
  },
  filtersRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterChipActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  groupBadge: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  groupBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  metaText: {
    fontSize: 13,
    color: "#6B7280",
  },
  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
});
