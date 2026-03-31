import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity,
  ImageBackground,
  Platform,
  KeyboardAvoidingView,
  ScrollView
} from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

type ErrorFields = {
  fullName?: string;
  email?: string;
  username?: string;
  password?: string;
  phone?: string;
};

export default function RegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"Muško" | "Žensko" | "">("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [errorFields, setErrorFields] = useState<ErrorFields>({});

  const handleRegister = async () => {
    setErrorMessage("");
    setErrorFields({});

    let errors: ErrorFields = {};
    if (!fullName) errors.fullName = "Unesite ime i prezime";
    if (!email) errors.email = "Unesite email";
    if (!username) errors.username = "Unesite korisničko ime";
    if (!password) errors.password = "Unesite lozinku";

    if (Object.keys(errors).length > 0) {
      setErrorFields(errors);
      return;
    }

    try {
      const res = await fetch("http://172.20.10.7:4000/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imePrezime: fullName,
          telefon: phone,
          email,
          korIme: username,
          lozinka: password,
          pol: gender
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.poruka || "Greška pri registraciji");
        return;
      }

      router.replace("/login");
    } catch (err) {
      console.error(err);
      setErrorMessage("Server nije dostupan");
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/background.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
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
              <Text style={styles.title}>Registracija</Text>
              <LinearGradient
                colors={["#009EE7", "#00d4ff", "#009EE7"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientLine}
              />

              {/* IME I PREZIME */}
              <View style={[
                styles.inputWrapper,
                errorFields.fullName ? styles.inputErrorBorder : null
              ]}>
                <Ionicons name="person-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  placeholder="Ime i prezime"
                  value={fullName}
                  onChangeText={setFullName}
                  style={styles.inputWithIcon}
                  placeholderTextColor="#6b7280"
                />
                {errorFields.fullName && <Text style={styles.errorText}>{errorFields.fullName}</Text>}
              </View>

              {/* POL */}
              <Text style={styles.label}>Pol</Text>

              <View style={styles.radioGroup}>
                <TouchableOpacity 
                  style={styles.radioOption} 
                  onPress={() => setGender("Muško")}
                >
                  <View style={[styles.radioCircle, gender === "Muško" && styles.radioSelected]} />
                  <Text style={styles.radioText}>Muško</Text>
                  <Ionicons name="male-outline" size={18} color="#009EE7" style={{ marginRight: 5 }} />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.radioOption} 
                  onPress={() => setGender("Žensko")}
                >
                  <View style={[styles.radioCircle, gender === "Žensko" && styles.radioSelected]} />
                  <Text style={styles.radioText}>Žensko</Text>
                  <Ionicons name="female-outline" size={18} color="#009EE7" style={{ marginRight: 5 }} />
                </TouchableOpacity>
              </View>

              {/* TELEFON */}
              <View style={styles.inputWrapper}>
                <Ionicons name="call-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  placeholder="Kontakt telefon"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  style={styles.inputWithIcon}
                  placeholderTextColor="#6b7280"
                />
              </View>

              {/* EMAIL */}
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  style={styles.inputWithIcon}
                  placeholderTextColor="#6b7280"
                />
              </View>

              {/* USERNAME */}
              <View style={styles.inputWrapper}>
                <Ionicons name="at-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  placeholder="Korisničko ime"
                  value={username}
                  onChangeText={setUsername}
                  style={styles.inputWithIcon}
                  placeholderTextColor="#6b7280"
                />
              </View>

              {/* PASSWORD */}
              <View style={styles.inputWrapper}>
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

              {errorMessage ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorBoxText}>{errorMessage}</Text>
                </View>
              ) : null}

              {/* REGISTER BUTTON */}
              <TouchableOpacity style={styles.button} onPress={handleRegister}>
                <Text style={styles.buttonText}>Registruj se</Text>
              </TouchableOpacity>

              {/* LOGIN LINK */}
              <Text style={styles.registerText}>
                Već imaš nalog?{" "}
                <Text 
                  style={styles.registerLink}
                  onPress={() => router.push("/login")}
                >
                  Prijavi se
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
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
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

  inputErrorBorder: {
    borderColor: "#ef4444",
  },

  errorText: {
    color: "#ef4444",
    fontSize: 13,
    marginBottom: 6,
  },

  errorBox: {
    width: "100%",
    backgroundColor: "#fee2e2",
    borderColor: "#ef4444",
    borderWidth: 1,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },

  errorBoxText: {
    color: "#b91c1c",
    fontSize: 14,
    textAlign: "center",
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 5,
    marginTop: 5,
  },

  radioGroup: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },

  radioOption: {
    flexDirection: "row",
    alignItems: "center",
  },

  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#009EE7",
    marginRight: 8,
  },

  radioSelected: {
    backgroundColor: "#009EE7",
  },

  radioText: {
    fontSize: 16,
    color: "#111827",
  },

});
