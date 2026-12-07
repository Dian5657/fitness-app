import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import Ejercicios from "../../components/Ejercicios";
import { supabase } from "../../lib/supabase";

function formatTime(totalMs) {
  const totalTenths = Math.floor(totalMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return {
    main: `${hh}:${mm}:${ss}`,
    tenths: `.${tenths}`,
    full: `${hh}:${mm}:${ss}.${tenths}`,
  };
}

export default function EntrenarScreen() {
  const { seccion } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState(
    seccion === "ejercicios" || seccion === "registros" || seccion === "cronometro"
      ? seccion
      : "cronometro"
  );

  useEffect(() => {
    if (
      seccion === "ejercicios" ||
      seccion === "registros" ||
      seccion === "cronometro"
    ) {
      setActiveTab(seccion);
    }
  }, [seccion]);

  // Estado del cronómetro
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  // Estado de registros en Supabase
  const [nombre, setNombre] = useState("");
  const [detalle, setDetalle] = useState("");
  const [registros, setRegistros] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      setElapsedMs((prev) => prev + 100);
    }, 100);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  async function loadRegistros() {
    setLoadingList(true);
    setErrorMessage("");

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setRegistros([]);
      setLoadingList(false);
      return;
    }

    const { data, error } = await supabase
      .from("registros")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
    } else {
      setRegistros(data ?? []);
    }

    setLoadingList(false);
  }

  useEffect(() => {
    loadRegistros();
  }, []);

  function handleStart() {
    setIsRunning(true);
  }

  function handlePause() {
    setIsRunning(false);
  }

  function handleResume() {
    setIsRunning(true);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  }

  function handleLap() {
    if (!isRunning && elapsedMs === 0) return;
    const lastLapTotal = laps.length > 0 ? laps[0].totalMs : 0;
    const parcialMs = Math.max(0, elapsedMs - lastLapTotal);
    const nuevaVuelta = {
      id: `${laps.length + 1}-${elapsedMs}`,
      numero: laps.length + 1,
      parcialMs,
      totalMs: elapsedMs,
    };
    setLaps((prev) => [nuevaVuelta, ...prev]);
  }

  async function handleSave() {
    setErrorMessage("");

    if (!nombre.trim()) {
      setErrorMessage("Ingresa un nombre para el registro.");
      return;
    }

    setSaving(true);
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setSaving(false);
      setErrorMessage("No hay una sesión activa.");
      return;
    }

    const { data, error } = await supabase
      .from("registros")
      .insert([
        {
          nombre: nombre.trim(),
          detalle: detalle.trim(),
          user_id: session.user.id,
        },
      ])
      .select()
      .single();

    setSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setNombre("");
    setDetalle("");
    if (data) {
      setRegistros((prev) => [data, ...prev]);
    } else {
      loadRegistros();
    }
  }

  const formatted = formatTime(elapsedMs);
  const isPaused = !isRunning && elapsedMs > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.modeSwitchContainer}>
        <Pressable
          style={[
            styles.modeTab,
            activeTab === "cronometro" && styles.modeTabActive,
          ]}
          onPress={() => setActiveTab("cronometro")}
        >
          <Text
            style={[
              styles.modeTabText,
              activeTab === "cronometro" && styles.modeTabTextActive,
            ]}
          >
            Cronómetro
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.modeTab,
            activeTab === "registros" && styles.modeTabActive,
          ]}
          onPress={() => setActiveTab("registros")}
        >
          <Text
            style={[
              styles.modeTabText,
              activeTab === "registros" && styles.modeTabTextActive,
            ]}
          >
            Registros
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.modeTab,
            activeTab === "ejercicios" && styles.modeTabActive,
          ]}
          onPress={() => setActiveTab("ejercicios")}
        >
          <Text
            style={[
              styles.modeTabText,
              activeTab === "ejercicios" && styles.modeTabTextActive,
            ]}
          >
            Ejercicios
          </Text>
        </Pressable>
      </View>

      {activeTab === "cronometro" ? (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.timerCard}>
            <Text style={styles.timerLabel}>TIEMPO DE CARRERA</Text>
            <View style={styles.timerDisplayRow}>
              <Text style={styles.timerMain}>{formatted.main}</Text>
              <Text style={styles.timerTenths}>{formatted.tenths}</Text>
            </View>

            <View style={styles.controlsGrid}>
              {!isRunning && !isPaused ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.controlButton,
                    styles.startButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleStart}
                >
                  <Text style={styles.controlButtonText}>Iniciar</Text>
                </Pressable>
              ) : null}

              {isRunning ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.controlButton,
                    styles.pauseButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handlePause}
                >
                  <Text style={styles.controlButtonText}>Pausar</Text>
                </Pressable>
              ) : null}

              {isPaused ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.controlButton,
                    styles.startButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={handleResume}
                >
                  <Text style={styles.controlButtonText}>Reanudar</Text>
                </Pressable>
              ) : null}

              <View style={styles.secondaryControlsRow}>
                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    styles.lapButton,
                    !isRunning && styles.disabledButton,
                    pressed && isRunning && styles.pressed,
                  ]}
                  onPress={handleLap}
                  disabled={!isRunning}
                >
                  <Text
                    style={[
                      styles.lapButtonText,
                      !isRunning && styles.disabledLapText,
                    ]}
                  >
                    Vuelta
                  </Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    styles.resetButton,
                    elapsedMs === 0 && !isRunning && styles.disabledButton,
                    pressed && elapsedMs > 0 && styles.pressed,
                  ]}
                  onPress={handleReset}
                  disabled={elapsedMs === 0 && !isRunning}
                >
                  <Text style={styles.controlButtonText}>Reiniciar</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.lapsHeader}>
            <Text style={styles.sectionTitle}>Vueltas</Text>
            <View style={styles.lapCounterBadge}>
              <Text style={styles.lapCounterText}>{laps.length}</Text>
            </View>
          </View>

          {laps.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Pulsa "Vuelta" mientras corres para registrar tiempos parciales.
              </Text>
            </View>
          ) : (
            <View style={styles.lapsList}>
              {laps.map((lap) => {
                const parcial = formatTime(lap.parcialMs);
                const total = formatTime(lap.totalMs);
                return (
                  <View key={lap.id} style={styles.lapCard}>
                    <Text style={styles.lapNumber}>Vuelta {lap.numero}</Text>
                    <View style={styles.lapTimes}>
                      <Text style={styles.lapSplit}>+{parcial.full}</Text>
                      <Text style={styles.lapTotal}>{total.full}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      ) : activeTab === "registros" ? (
        <FlatList
          data={registros}
          keyExtractor={(item, index) =>
            item?.id != null ? String(item.id) : String(index)
          }
          contentContainerStyle={styles.container}
          ListHeaderComponent={
            <View style={styles.headerContent}>
              <View style={styles.formCard}>
                <Text style={styles.cardTitle}>Nuevo registro</Text>

                {errorMessage ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                  </View>
                ) : null}

                <View style={styles.field}>
                  <Text style={styles.label}>Nombre</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. Press banca"
                    placeholderTextColor="#9CA3AF"
                    value={nombre}
                    onChangeText={setNombre}
                    editable={!saving}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Detalle</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Ej. 4x8 con 80 kg"
                    placeholderTextColor="#9CA3AF"
                    value={detalle}
                    onChangeText={setDetalle}
                    multiline
                    numberOfLines={3}
                    editable={!saving}
                  />
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.primaryButton,
                    (pressed || saving) && styles.pressed,
                  ]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Guardar</Text>
                  )}
                </Pressable>
              </View>

              <Text style={styles.sectionTitle}>Mis registros</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.recordCard}>
              <Text style={styles.recordTitle}>{item.nombre}</Text>
              {item.detalle ? (
                <Text style={styles.recordDetail}>{item.detalle}</Text>
              ) : null}
              {item.created_at ? (
                <Text style={styles.recordDate}>
                  {new Date(item.created_at).toLocaleString()}
                </Text>
              ) : null}
            </View>
          )}
          ListEmptyComponent={
            loadingList ? (
              <ActivityIndicator color="#2563EB" style={styles.emptyLoader} />
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  Aún no tienes registros guardados.
                </Text>
              </View>
            )
          }
        />
      ) : (
        <Ejercicios />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  modeSwitchContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginTop: 12,
    padding: 4,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  modeTabActive: {
    backgroundColor: "#2563EB",
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  modeTabTextActive: {
    color: "#FFFFFF",
  },
  container: {
    padding: 20,
    gap: 14,
  },
  timerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    gap: 20,
  },
  timerLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    color: "#6B7280",
  },
  timerDisplayRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "center",
  },
  timerMain: {
    fontSize: 46,
    fontWeight: "700",
    color: "#111827",
    fontVariant: ["tabular-nums"],
  },
  timerTenths: {
    fontSize: 32,
    fontWeight: "700",
    color: "#2563EB",
    fontVariant: ["tabular-nums"],
  },
  controlsGrid: {
    width: "100%",
    gap: 10,
  },
  controlButton: {
    width: "100%",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  startButton: {
    backgroundColor: "#2563EB",
  },
  pauseButton: {
    backgroundColor: "#F97316",
  },
  controlButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryControlsRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  lapButton: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#2563EB",
  },
  lapButtonText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
  },
  disabledLapText: {
    color: "#6B7280",
  },
  resetButton: {
    backgroundColor: "#6B7280",
  },
  disabledButton: {
    opacity: 0.45,
  },
  lapsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  lapCounterBadge: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  lapCounterText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2563EB",
  },
  lapsList: {
    gap: 10,
  },
  lapCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lapNumber: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  lapTimes: {
    alignItems: "flex-end",
    gap: 2,
  },
  lapSplit: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2563EB",
    fontVariant: ["tabular-nums"],
  },
  lapTotal: {
    fontSize: 12,
    color: "#6B7280",
    fontVariant: ["tabular-nums"],
  },
  headerContent: {
    gap: 16,
    marginBottom: 4,
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 13,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
  },
  textArea: {
    minHeight: 72,
    textAlignVertical: "top",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
  },
  recordCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  recordDetail: {
    fontSize: 14,
    color: "#374151",
  },
  recordDate: {
    fontSize: 12,
    color: "#6B7280",
  },
  emptyLoader: {
    marginTop: 16,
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
  pressed: {
    opacity: 0.85,
  },
});
