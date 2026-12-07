import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const SEXO_OPTIONS = ["Hombre", "Mujer", "Otro"];
const RESET_REDIRECT_URL = "https://fitness-app-maqueta.netlify.app/reset";

export default function LoginScreen() {
  const [isSignUp, setIsSignUp] = useState(false);

  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [telefono, setTelefono] = useState("");
  const [edad, setEdad] = useState("");
  const [sexo, setSexo] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [pendingPerfil, setPendingPerfil] = useState(null);

  function toggleMode() {
    setIsSignUp((prev) => !prev);
    setErrorMessage("");
    setInfoMessage("");
  }

  async function handleSignIn() {
    setErrorMessage("");
    setInfoMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Ingresa tu correo y contraseña.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
    }
  }

  async function handleSignUp() {
    setErrorMessage("");
    setInfoMessage("");

    if (
      !nombres.trim() ||
      !apellidos.trim() ||
      !telefono.trim() ||
      !edad.trim() ||
      !sexo ||
      !email.trim() ||
      !password
    ) {
      setErrorMessage("Completa todos los campos para crear tu cuenta.");
      return;
    }

    const edadTexto = edad.trim();
    const edadNumero = Number(edadTexto);
    if (
      !/^\d+$/.test(edadTexto) ||
      Number.isNaN(edadNumero) ||
      edadNumero < 1 ||
      edadNumero > 120
    ) {
      setErrorMessage("La edad debe ser un número entre 1 y 120.");
      return;
    }

    const perfilData = {
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      telefono: telefono.trim(),
      edad: edadNumero,
      sexo,
    };

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: perfilData,
      },
    });

    if (error) {
      setLoading(false);
      setErrorMessage(error.message);
      return;
    }

    if (data.session && data.user) {
      const { error: perfilError } = await supabase.from("perfiles").insert([
        {
          user_id: data.user.id,
          ...perfilData,
        },
      ]);
      setLoading(false);

      if (perfilError) {
        setErrorMessage(perfilError.message);
      }
      return;
    }

    setLoading(false);
    setPendingPerfil(perfilData);
    setInfoMessage(
      "Cuenta creada. Revisa tu correo para confirmarla antes de entrar."
    );
  }

  async function handleForgotPassword() {
    setErrorMessage("");
    setInfoMessage("");

    if (!email.trim()) {
      setErrorMessage(
        "Escribe tu correo electrónico para restablecer tu contraseña."
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: RESET_REDIRECT_URL,
    });
    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setInfoMessage("Revisa tu correo para restablecer la contraseña");
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>
                {isSignUp ? "Crear cuenta" : "Iniciar sesión"}
              </Text>
              <Text style={styles.subtitle}>
                {isSignUp
                  ? "Completa tus datos para registrarte"
                  : "Accede para registrar tus entrenamientos"}
              </Text>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {infoMessage ? (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>{infoMessage}</Text>
              </View>
            ) : null}

            {isSignUp ? (
              <>
                <View style={styles.field}>
                  <Text style={styles.label}>Nombres</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Tus nombres"
                    placeholderTextColor="#9CA3AF"
                    value={nombres}
                    onChangeText={setNombres}
                    autoCapitalize="words"
                    editable={!loading}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Apellidos</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Tus apellidos"
                    placeholderTextColor="#9CA3AF"
                    value={apellidos}
                    onChangeText={setApellidos}
                    autoCapitalize="words"
                    editable={!loading}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Número de teléfono</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. 3001234567"
                    placeholderTextColor="#9CA3AF"
                    value={telefono}
                    onChangeText={setTelefono}
                    keyboardType="numeric"
                    editable={!loading}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Edad</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Ej. 25"
                    placeholderTextColor="#9CA3AF"
                    value={edad}
                    onChangeText={setEdad}
                    keyboardType="numeric"
                    maxLength={3}
                    editable={!loading}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Sexo</Text>
                  <View style={styles.sexoRow}>
                    {SEXO_OPTIONS.map((option) => {
                      const selected = sexo === option;
                      return (
                        <Pressable
                          key={option}
                          style={[
                            styles.sexoOption,
                            selected && styles.sexoOptionSelected,
                          ]}
                          onPress={() => setSexo(option)}
                          disabled={loading}
                        >
                          <Text
                            style={[
                              styles.sexoOptionText,
                              selected && styles.sexoOptionTextSelected,
                            ]}
                          >
                            {option}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Correo</Text>
              <TextInput
                style={styles.input}
                placeholder="tu@correo.com"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                editable={!loading}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Contraseña</Text>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
                editable={!loading}
              />
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                (pressed || loading) && styles.pressed,
              ]}
              onPress={isSignUp ? handleSignUp : handleSignIn}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isSignUp ? "Crear cuenta" : "Entrar"}
                </Text>
              )}
            </Pressable>

            {!isSignUp ? (
              <Pressable
                style={styles.linkButton}
                onPress={handleForgotPassword}
                disabled={loading}
              >
                <Text style={styles.secondaryLinkText}>
                  ¿Olvidaste tu contraseña?
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              style={styles.linkButton}
              onPress={toggleMode}
              disabled={loading}
            >
              <Text style={styles.linkText}>
                {isSignUp
                  ? "Ya tengo cuenta, iniciar sesión"
                  : "Crear cuenta nueva"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 14,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111827",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 13,
  },
  infoBox: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 10,
    padding: 12,
  },
  infoText: {
    color: "#1D4ED8",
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
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
  },
  sexoRow: {
    flexDirection: "row",
    gap: 8,
  },
  sexoOption: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  sexoOptionSelected: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  sexoOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },
  sexoOptionTextSelected: {
    color: "#FFFFFF",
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
  linkButton: {
    alignItems: "center",
    paddingVertical: 6,
  },
  secondaryLinkText: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "500",
  },
  linkText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "600",
  },
  pressed: {
    opacity: 0.85,
  },
});
