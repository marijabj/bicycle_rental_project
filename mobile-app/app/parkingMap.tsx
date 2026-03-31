import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ImageBackground } from "react-native";
import { useEffect, useState } from "react";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Callout } from "react-native-maps";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
let MapView: any;
let Marker: any;

if (Platform.OS !== "web") {
  const Maps = require("react-native-maps");
  MapView = Maps.default;
  Marker = Maps.Marker;
}

export default function ParkingMapScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { rentId, trajanje, cena } = params;
  const [parkings, setParkings] = useState<any[]>([]);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    const fetchParkings = async () => {
      try {
        const res = await fetch("http://172.20.10.7:4000/bikes/get-parkings");
        const data = await res.json();
        setParkings(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchParkings();
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Dozvola odbijena", "Morate omogućiti pristup lokaciji");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setUserLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })();
  }, []);

  if (Platform.OS === "web") {
    return (
      <View style={styles.overlay}>
        <Text style={{ textAlign: "center", marginTop: 20 }}>
          Mapa nije dostupna na web verziji
        </Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={require("../assets/images/background.jpg")}
      style={styles.background}
    >
      <SafeAreaView style={styles.overlay}>

        {/* BELA KARTICA */}
        <View style={styles.headerCard}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.replace("/(tabs)/activeRenting")}>
              <Ionicons name="arrow-back" size={28} color="#009EE7" />
            </TouchableOpacity>
            <Text style={styles.title}>Odaberite parking</Text>
          </View>

          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* MAPA ISPOD NASLOVA */}
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: parkings[0]?.latitude || 44.8723,
                longitude: parkings[0]?.longitude || 20.6401,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              {/* PARKING PINOVI */}
              {parkings
                .filter(p => p.kapacitet > 0) 
                .map(p => (
                  <Marker
                    key={p.id}
                    coordinate={{
                      latitude: Number(p.latitude),
                      longitude: Number(p.longitude),
                    }}
                    pinColor={p.kapacitet > 0 ? "#333" : "#999"} 
                  >
                    <Callout
                      onPress={() => {
                        router.push({
                          pathname: "/bikeReturn",
                          params: { rentId, parkingId: p.id, trajanje, cena },
                        });
                      }}
                    >
                      <View style={{ width: 200, padding: 10, backgroundColor: "white", borderRadius: 10 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                          <View
                            style={[
                              styles.statusDot,
                              { backgroundColor: p.kapacitet > 0 ? "green" : "red" },
                            ]}
                          />
                          <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                            {p.kapacitet > 0 ? "Slobodan" : "Pun"}
                          </Text>
                        </View>

                        <Text>Parking ID: {p.id.replace("p", "")}</Text>
                        <Text>Lokacija: {p.lokacija}</Text>
                        <Text>Slobodna mesta: {p.kapacitet}</Text>
                        <Text style={{ marginTop: 8, color: "#009EE7", fontWeight: "bold" }}>
                          Klikni da odabereš parking
                        </Text>
                      </View>
                    </Callout>
                  </Marker>
              ))}
            </MapView>
          </View>
        </View>
      </SafeAreaView>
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
    padding: 10,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  title: {
    flex: 1,
    fontSize: 26,
    fontWeight: "bold",
    color: "#334155",
    textAlign: "center", 
  },

  headerCard: {
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 18,
    padding: 15,
    margin: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 12,
    flex: 1,
  },

  gradientLine: { 
    width: "100%", 
    height: 2, 
    borderRadius: 2, 
    marginTop: 5 
  },

  mapContainer: {
    marginTop: 10,
    flex: 1,
    borderRadius: 15,
    overflow: "hidden",
  },

  map: {
    flex: 1,
  },

  rentButton: {
    backgroundColor: "#009EE7", 
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center"
  },
  rentButtonText: {
    color: "#fff", 
    fontWeight: "bold",
    fontSize: 16
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
});
