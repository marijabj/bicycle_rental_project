import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

type ErrorFields = {
  currentPass?: string;
  newPass?: string;
  confirmPass?: string;
};

export default function ChangePasswordScreen() {
  const { username } = useLocalSearchParams();
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorFields, setErrorFields] = useState<ErrorFields>({});
    
  const router = useRouter();

  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handleChangePassword = async () => {
    setErrorMessage("");
    setErrorFields({});

    let errors: ErrorFields = {};
    if (!currentPass) errors.currentPass = "Unesite trenutnu lozinku";
    if (!newPass) errors.newPass = "Unesite novu lozinku";
    if (!confirmPass) errors.confirmPass = "Potvrdite novu lozinku";
    if (newPass && confirmPass && newPass !== confirmPass) errors.confirmPass = "Lozinke se ne poklapaju";

    if (Object.keys(errors).length > 0) {
      setErrorFields(errors);
      return;
    }

    try {
      const userRes = await fetch(`http://172.20.10.7:4000/users/${username}`);
      const user = await userRes.json();

      if (!userRes.ok) {
        setErrorMessage("Korisnik nije pronađen");
        return;
      }

      if (user.password !== currentPass) {
        setErrorMessage("Stara lozinka nije tačna");
        return;
      }

      const updateRes = await fetch(`http://172.20.10.7:4000/users/update/${username}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPass }),
      });

      const updateData = await updateRes.json();

      if (!updateRes.ok) {
        setErrorMessage(updateData.poruka || "Greška pri promeni lozinke");
        return;
      }

      setErrorMessage(""); 
      router.replace({ pathname: "/(tabs)/profile", params: { username } });

    } catch (err) {
      console.error(err);
      setErrorMessage("Server nije dostupan");
    }
  };

  return (
    <ImageBackground
      source={require("../assets/images/background.jpg")}
      style={styles.background}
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
        <View style={styles.profileCard}>
          
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.replace({
                pathname: "/(tabs)/profile",
                params: { username: username }
            })}>
              <Ionicons name="arrow-back" size={24} color="#009EE7" />
            </TouchableOpacity>

            <Text style={styles.title}>Promena lozinke</Text>
            
          </View>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* CARD */}
          <View style={styles.card}>
            <TextInput
              placeholder="Trenutna lozinka"
              placeholderTextColor="#ddd"
              secureTextEntry
              style={styles.input}
              value={currentPass}
              onChangeText={setCurrentPass}
            />
            {errorFields.currentPass && <Text style={styles.errorText}>{errorFields.currentPass}</Text>}

            <TextInput
              placeholder="Nova lozinka"
              placeholderTextColor="#ddd"
              secureTextEntry
              style={styles.input}
              value={newPass}
              onChangeText={setNewPass}
            />
            {errorFields.newPass && <Text style={styles.errorText}>{errorFields.newPass}</Text>}

            <TextInput
              placeholder="Potvrda nove lozinke"
              placeholderTextColor="#ddd"
              secureTextEntry
              style={styles.input}
              value={confirmPass}
              onChangeText={setConfirmPass}
            />
            {errorFields.confirmPass && <Text style={styles.errorText}>{errorFields.confirmPass}</Text>}

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorBoxText}>{errorMessage}</Text>
              </View>
            ) : null}

            <TouchableOpacity style={styles.button} onPress={handleChangePassword}>
              <Text style={styles.buttonText}>Sačuvaj lozinku</Text>
            </TouchableOpacity>
          </View>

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

  profileCard: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#334155",
  },

  gradientLine: {
    width: "100%",
    height: 2,
    borderRadius: 2,
    marginTop: 5,
    marginBottom: 25,
  },

  card: {
    backgroundColor: "rgba(0,158,231,0.75)",
    borderRadius: 20,
    padding: 20,
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },

  button: {
    backgroundColor: "white",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "#009EE7",
    fontSize: 16,
    fontWeight: "bold",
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

});
