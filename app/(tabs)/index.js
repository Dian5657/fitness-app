import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";

function getUserDisplayName(user) {
  if (!user) return "";
  const nombres = user.user_metadata?.nombres?.trim();
  if (nombres) return nombres;
  if (user.email) return user.email.split("@")[0];
  return "";
}

const SUMMARY_CARDS = [
  { id: "workouts", label: "Entrenos semana", value: "3 / 4" },
  { id: "weight", label: "Último peso", value: "78.5 kg" },
  { id: "rest", label: "Descanso", value: "Óptimo" },
];

const LAST_SESSION = {
  title: "Torso Fuerza",
  date: "04 Feb",
  duration: "1h 15m",
  volume: "4200 kg",
};

const QUICK_ACCESS = [
  {
    id: "exercises",
    title: "Ejercicios",
    subtitle: "Explorar catálogo",
    route: { pathname: "/entrenar", params: { seccion: "ejercicios" } },
  },
  {
    id: "timer",
    title: "Temporizador",
    subtitle: "Controlar descanso",
    route: "/descanso",
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getUser()
      .then(({ data: { user } }) => {
        if (!isMounted) return;
        setDisplayName(getUserDisplayName(user));
      })
      .catch(() => {
        if (!isMounted) return;
        setDisplayName("");
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setDisplayName(getUserDisplayName(session?.user ?? null));
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Saludo */}
        <View style={styles.header}>
          {displayName ? (
            <Text style={styles.greeting}>Hola, {displayName}</Text>
          ) : null}
          <Text style={styles.subtitle}>Tu resumen de hoy</Text>
        </View>

        {/* Tarjetas de resumen */}
        <View style={styles.summaryRow}>
          {SUMMARY_CARDS.map((item) => (
            <View key={item.id} style={styles.summaryCard}>
              <Text style={styles.summaryValue}>{item.value}</Text>
              <Text style={styles.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Botón principal */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push("/entrenar")}
        >
          <Text style={styles.primaryButtonText}>Empezar Entrenamiento</Text>
        </Pressable>

        {/* Última Sesión */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Última Sesión</Text>
          <Pressable
            style={({ pressed }) => [
              styles.card,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/historial")}
          >
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionTitle}>{LAST_SESSION.title}</Text>
              <Text style={styles.sessionDate}>{LAST_SESSION.date}</Text>
            </View>
            <View style={styles.sessionStats}>
              <View style={styles.statBadge}>
                <Text style={styles.statLabel}>Duración</Text>
                <Text style={styles.statValue}>{LAST_SESSION.duration}</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statLabel}>Volumen</Text>
                <Text style={styles.statValue}>{LAST_SESSION.volume}</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Accesos rápidos */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accesos rápidos</Text>
          <View style={styles.quickRow}>
            {QUICK_ACCESS.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.quickCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push(item.route)}
              >
                <Text style={styles.quickTitle}>{item.title}</Text>
                <Text style={styles.quickSubtitle}>{item.subtitle}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  container: {
    padding: 20,
    gap: 20,
  },
  header: {
    gap: 4,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2563EB",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  primaryButton: {
    backgroundColor: "#2563EB",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 14,
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  sessionDate: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2563EB",
  },
  sessionStats: {
    flexDirection: "row",
    gap: 12,
  },
  statBadge: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 12,
    gap: 2,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  statValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  quickRow: {
    flexDirection: "row",
    gap: 12,
  },
  quickCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 4,
  },
  quickTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2563EB",
  },
  quickSubtitle: {
    fontSize: 13,
    color: "#6B7280",
  },
  pressed: {
    opacity: 0.85,
  },
});
