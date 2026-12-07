import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";

export default function EntrenarScreen() {
  const [nombre, setNombre] = useState("");
  const [detalle, setDetalle] = useState("");
  const [registros, setRegistros] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchRegistros = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchRegistros();
  }, [fetchRegistros]);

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
      fetchRegistros();
    }
  }

  async function handleSignOut() {
    setErrorMessage("");
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    setSigningOut(false);

    if (error) {
      setErrorMessage(error.message);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={registros}
        keyExtractor={(item, index) =>
          item?.id != null ? String(item.id) : String(index)
        }
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View style={styles.headerContent}>
            <View style={styles.topBar}>
              <Text style={styles.title}>Entrenar</Text>
              <Pressable
                style={({ pressed }) => [
                  styles.signOutButton,
                  (pressed || signingOut) && styles.pressed,
                ]}
                onPress={handleSignOut}
                disabled={signingOut}
              >
                <Text style={styles.signOutText}>
                  {signingOut ? "Saliendo..." : "Cerrar sesión"}
                </Text>
              </Pressable>
            </View>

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
            <ActivityIndicator
              color="#2563EB"
              style={styles.emptyLoader}
            />
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Aún no tienes registros guardados.
              </Text>
            </View>
          )
        }
      />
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
    gap: 12,
  },
  headerContent: {
    gap: 16,
    marginBottom: 4,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  signOutButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  signOutText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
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
  },
  pressed: {
    opacity: 0.85,
  },
});
