import { View, Text, StyleSheet, Image, ImageBackground, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";

export default function ActiveRentScreen() {
  const [username, setUsername] = useState<string | null>(null);
  const [rent, setRent] = useState<any>(null);
  const [duration, setDuration] = useState(0);
  const [price, setPrice] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const loadActiveRent = async () => {
        const username = await AsyncStorage.getItem("username");
        if (!username) return;

        const res = await fetch(`http://172.20.10.7:4000/rentals/active-rental/${username}`);
        const data = await res.json();
        setRent(data || null);
      };

      loadActiveRent();
    }, [])
  );

  useEffect(() => {
    if (!rent) return;

    const startDate = parseDate(rent.pocetak);

    const interval = setInterval(() => {
      const now = new Date();
      const diff = now.getTime() - startDate.getTime();

      setDuration(diff);

      const hours = diff / (1000 * 60 * 60);
      setPrice(Math.round(hours * rent.cenaPoSatu));
    }, 1000);

    return () => clearInterval(interval);
  }, [rent]);

  const finishRent = async () => {
    router.replace({
      pathname: "/parkingMap",
      params: { rentId: rent.id, trajanje: formatDuration(duration), cena: price }
    });
  };

  const parseDate = (dateStr: string) => {
    const [d, t] = dateStr.split(" ");
    const [day, month, year] = d.split(".").map(Number);
    const [h, m] = t.split(":").map(Number);
    return new Date(year, month - 1, day, h, m);
  };

  const formatDuration = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2,"0")}:${m.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`;
  };

  const bikeImages: any = {
    Gradski: require("../../assets/images/gradski.jpg"),
    Elektricni: require("../../assets/images/elektricni.webp"),
    Planinski: require("../../assets/images/planinski.jpg"),
  };

  return (
    <ImageBackground
      source={require("../../assets/images/background.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay}>

        <View style={styles.profileCard}>

          {/* NASLOV */}
          <Text style={styles.title}>Aktivno iznajmljivanje</Text>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* GLAVNA KARTICA */}
          <View style={styles.card}>

            {/* SLIKA BICIKLA */}
            {rent && (
              <Image
                source={bikeImages[rent.tipBicikla] || bikeImages.Gradski}
                style={styles.avatar}
              />
            )}

            {/* ID BICIKLA */}
            {rent ? (
              <>
                <Text style={styles.username}>#{rent.bicikl}</Text>

                <Text style={styles.infoText}>Početak: {rent.pocetak}</Text>
                <Text style={styles.infoText}>Trajanje: {formatDuration(duration)}</Text>
                <Text style={styles.infoText}>Ukupna cena: {price} RSD</Text>

                {/* DUGME ZAVRŠI */}
                <TouchableOpacity style={styles.finishButton} onPress={finishRent}>
                  <Text style={styles.finishText}>Završi</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.infoText}>Nemate aktivno iznajmljivanje</Text>
            )}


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

  title: {
    fontSize: 26,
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

  infoText: {
    color: "white",
    fontSize: 16,
    marginVertical: 4,
  },

  finishButton: {
    marginTop: 25,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 35,
    paddingVertical: 12,
    borderRadius: 25,
  },

  finishText: {
    color: "#009EE7",
    fontSize: 16,
    fontWeight: "bold",
  },
});

