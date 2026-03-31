import { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, ImageBackground, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProfileScreen() {
  const [username, setUsername] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const storedUsername = await AsyncStorage.getItem('username');
        if (!storedUsername) {
          console.log("Username nije pronađen u AsyncStorage");
          return;
        }
        setUsername(storedUsername);

        const res = await fetch(`http://172.20.10.7:4000/users/${storedUsername}`);
        if (!res.ok) throw new Error("Korisnik ne postoji");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [username]);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("username");
      router.replace("/");
    } catch (err) {
      console.error("Greška pri odjavi:", err);
    }
  };

  if (loading) {
    return (
      <View style={[styles.background, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "white", fontSize: 18 }}>Učitavanje...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.background, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: "white", fontSize: 18 }}>Korisnik nije pronađen</Text>
      </View>
    );
  }

  const avatarSource =
    user.pol === "Žensko"
      ? require("../../assets/images/female.png")
      : require("../../assets/images/male.png");

  return (
    <ImageBackground
      source={require("../../assets/images/background.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay}>
        <View style={styles.profileCard}>

          {/* NASLOV I LOGOUT */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Moj Profil</Text>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={28} color="#009EE7" />
            </TouchableOpacity>
          </View>

          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          <View style={styles.card}>
            <Image source={avatarSource} style={styles.avatar} />
            <Text style={styles.username}>{user.username}</Text>

            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={22} color="white" />
              <Text style={styles.infoText}>{user.imePrezime}</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/editField",
                    params: {
                      username: user.username,
                      field: "imePrezime",
                      value: user.imePrezime,
                      label: "Ime i prezime"
                    }
                  })
                }
              >
                <Ionicons name="create-outline" size={20} color="white" />
              </TouchableOpacity>

            </View>

            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={22} color="white" />
              <Text style={styles.infoText}>{user.telefon}</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/editField",
                    params: {
                      username: user.username,
                      field: "telefon",
                      value: user.telefon,
                      label: "Telefon"
                    }
                  })
                }
              >
                <Ionicons name="create-outline" size={20} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={22} color="white" />
              <Text style={styles.infoText}>{user.email}</Text>
              <TouchableOpacity
                onPress={() =>
                  router.push({
                    pathname: "/editField",
                    params: {
                      username: user.username,
                      field: "email",
                      value: user.email,
                      label: "Email"
                    }
                  })
                }
              >
                <Ionicons name="create-outline" size={20} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="lock-closed-outline" size={22} color="white" />
              <Text style={styles.infoText}>
                {user ? "*".repeat(user.password.length) : "********"}
              </Text>
              <TouchableOpacity onPress={() => router.replace({
                  pathname: "/changePassword",
                  params: { username: user.username }
                })}>
                <Ionicons name="create-outline" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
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

  headerRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center",
    width: "100%", 
    marginBottom: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#334155",
    marginBottom: 0,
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

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 6,
  },

  infoText: {
    flex: 1,
    color: "white",
    fontSize: 16,
    marginLeft: 10,
  },
});

