import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function LoginScreen() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loginError, setLoginError] = useState("");
  const [errorUser, setErrorUser] = useState("");
  const [errorPass, setErrorPass] = useState("");

  const handleLogin = async () => {
    setLoginError("");
    setErrorUser("");
    setErrorPass("");

    if (!username) {
      setErrorUser("Unesite korisničko ime");
      return;
    }

    if (!password) {
      setErrorPass("Unesite lozinku");
      return;
    }

    try {
      const res = await fetch("http://172.20.10.7:4000/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          korIme: username,
          lozinka: password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setLoginError(data.poruka || "Greška pri prijavi");
        return;
      }

      await AsyncStorage.setItem("username", data.username);

      router.replace({
        pathname: "/(tabs)/profile",
        params: { username: data.username }
      });

    } catch (err) {
      console.error(err);
      setLoginError("Server nije dostupan");
    }
  };

  return (
      <ImageBackground
        source={require("../assets/images/background.jpg")}
        style={styles.background}
        resizeMode="cover"
      >
        {/* OVERLAY */}
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
            style={{ flex: 1, width: "100%" }}
          >
            <ScrollView
              contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.formCard}>

                {/* NASLOV */}
                <Text style={styles.title}>Prijava</Text>
                <LinearGradient
                  colors={["#009EE7", "#00d4ff", "#009EE7"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradientLine}
                />

                {/* USERNAME */}
                <View style={[styles.inputWrapper, errorUser ? styles.inputErrorBorder : null]}>
                  <Ionicons name="person-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                  <TextInput
                    placeholder="Korisničko ime"
                    value={username}
                    onChangeText={setUsername}
                    style={styles.inputWithIcon}
                    placeholderTextColor="#6b7280"
                  />
                </View>
                {errorUser ? <Text style={styles.errorText}>{errorUser}</Text> : null}

                {/* PASSWORD */}
                <View style={[styles.inputWrapper, errorPass ? styles.inputErrorBorder : null]}>
                  <Ionicons name="lock-closed-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                  
                  <TextInput
                    placeholder="Lozinka"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={styles.inputWithIcon}
                    placeholderTextColor="#6b7280"
                  />

                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons 
                      name={showPassword ? "eye-off-outline" : "eye-outline"} 
                      size={20} 
                      color="#6b7280" 
                    />
                  </TouchableOpacity>
                </View>
                {loginError ? (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorBoxText}>{loginError}</Text>
                  </View>
                ) : null}

                {/* LOGIN BUTTON */}
                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                  <Text style={styles.buttonText}>Prijavi se</Text>
                </TouchableOpacity>

                {/* REGISTER LINK */}
                <Text style={styles.registerText}>
                  Nemaš nalog?{" "}
                  <Text 
                    style={styles.registerLink}
                    onPress={() => router.push("/register")}
                  >
                    Registruj se
                  </Text>
                </Text>

              </View>
            </ScrollView>
          </KeyboardAvoidingView>

        </View>
      </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(10,37,64,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 10,
  },

  gradientLine: {
    width: "100%",
    height: 2,
    borderRadius: 2,
    marginTop: 5,
    marginBottom: 25,
    },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "white",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  inputErrorBorder: {
    borderColor: "#ef4444",
  },

  inputIcon: {
    marginRight: 8,
  },

  inputWithIcon: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: "#111827",
  },

  errorText: {
    color: "#ef4444",
    fontSize: 13,
    marginBottom: 8,
  },

  button: {
    width: "100%",
    backgroundColor: "#009EE7",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  registerText: {
    color: "#334155",
    marginTop: 20,
    fontSize: 14,
    textAlign: "center",
  },

  registerLink: {
    color: "#009EE7",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },

  formCard: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 20,
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },

  errorBox: {
    width: "100%",
    backgroundColor: "#fee2e2",
    borderColor: "#ef4444",
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  errorBoxText: {
    color: "#b91c1c",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },

});

