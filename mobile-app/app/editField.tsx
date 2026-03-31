import { View, Text, TextInput, StyleSheet, TouchableOpacity, Image, ImageBackground, Platform, KeyboardAvoidingView, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export default function EditField() {
  const { username, field, value, label } = useLocalSearchParams();
  const router = useRouter();
  const [newValue, setNewValue] = useState(value as string);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`http://172.20.10.7:4000/users/${username}`);
        if (!res.ok) throw new Error("Korisnik ne postoji");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUser();
  }, [username]);

  const save = async () => {
    try {
      const res = await fetch(`http://172.20.10.7:4000/users/update/${username}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field as string]: newValue }),
      });

      if (!res.ok) throw new Error("Greška pri update-u");

      router.replace({
        pathname: "/(tabs)/profile",
        params: { refresh: Date.now() }
      });
    } catch (err) {
      console.error(err);
      alert("Greška pri čuvanju");
    }
  };

  const avatarSource =
    user?.pol === "Žensko"
      ? require("../assets/images/female.png")
      : require("../assets/images/male.png")

  const getFieldIcon = (field: string) => {
    switch (field) {
      case "imePrezime":
        return "person-outline"
      case "telefon":
        return "call-outline"
      case "email":
        return "mail-outline"
      default:
        return "create-outline"
    }
  }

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
                params: { refresh: Date.now() }
            })}>
              <Ionicons name="arrow-back" size={24} color="#009EE7" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Izmeni {label}</Text>
          </View>

          <LinearGradient
                colors={["#009EE7", "#00d4ff", "#009EE7"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradientLine}
            />

          <View style={styles.card}>
            <Image source={avatarSource} style={styles.avatar} />
            <Text style={styles.username}>{username}</Text>
            <View style={styles.editRow}>
              <Ionicons name={getFieldIcon(field as string)} size={22} color="white" />

              <TextInput
                value={newValue}
                onChangeText={setNewValue}
                style={styles.input}
                placeholder={`Unesi ${label}`}
                placeholderTextColor="#d1d5db"
              />

              <TouchableOpacity style={styles.saveButton} onPress={save}>
                <Ionicons name="checkmark" size={24} color="white" />
              </TouchableOpacity>
            </View>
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
    padding: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#334155",
    marginLeft: 12,
  },

  gradientLine: {
    width: "100%",
    height: 2,
    borderRadius: 2,
    marginTop: 5,
    marginBottom: 25,
  },

  card: {
    backgroundColor: "rgba(0,158,231,0.7)",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "white",
    marginBottom: 10,
  },

  username: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  editRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 10,
    borderRadius: 12,
  },

  input: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    fontSize: 16,
    marginHorizontal: 10,
  },

  saveButton: {
    backgroundColor: "#009EE7",
    padding: 10,
    borderRadius: 10,
  },
    
});
