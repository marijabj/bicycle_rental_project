import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ImageBackground, Platform, Alert, TouchableOpacity, Modal } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Callout } from 'react-native-maps';
import { SafeAreaView } from "react-native-safe-area-context";
import * as Location from 'expo-location';
let MapView: any;
let Marker: any;

if (Platform.OS !== "web") {
  const Maps = require("react-native-maps");
  MapView = Maps.default;
  Marker = Maps.Marker;
}

export default function MapScreen() {
  const [bikes, setBikes] = useState<any[]>([]);
  const [parkings, setParkings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number, longitude: number } | null>(null);
  const [legendVisible, setLegendVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchBikes = async () => {
      try {
        const res = await fetch("http://172.20.10.7:4000/bikes/get-bikes");
        const data = await res.json();
        if (isMounted) setBikes(data);
      } catch (err) {
        console.error("Bike fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();

    const interval = setInterval(fetchBikes, 3500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchParkings = async () => {
      try {
        const res = await fetch("http://172.20.10.7:4000/bikes/get-parkings");
        const data = await res.json();
        if (isMounted) setParkings(data);
      } catch (err) {
        console.error("Parking fetch error:", err);
      }
    };

    fetchParkings();
    const interval = setInterval(fetchParkings, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Dozvola odbijena', 'Morate omogućiti pristup lokaciji');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });
    })();
  }, []);

  // boja pina po tipu bicikla
  const getPinColor = (type: string) => {
    switch (type) {
      case "Gradski":
        return "#033AA8"; 
      case "Elektricni":
        return "green";  
      case "Planinski":
        return "orange"; 
      default:
        return "#333";  
    }
  };

  // udaljenost
  function calculateDistance(loc1: { latitude: number, longitude: number }, loc2: { latitude: number, longitude: number }) {
    const toRad = (value: number) => (value * Math.PI) / 180;

    const R = 6371;
    const dLat = toRad(loc2.latitude - loc1.latitude);
    const dLon = toRad(loc2.longitude - loc1.longitude);

    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(toRad(loc1.latitude)) * Math.cos(toRad(loc2.latitude)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    const d = R * c;
    return d.toFixed(2);
  }

  const offsetCoordinates = (latitude: number, longitude: number, index: number) => {
    const offset = 0.00005; 
    const latOffset = (Math.random() - 0.5) * offset + index * 0.00001;
    const lonOffset = (Math.random() - 0.5) * offset + index * 0.00001;
    return { latitude: latitude + latOffset, longitude: longitude + lonOffset };
  };

  return (
    <ImageBackground
      source={require("../../assets/images/background.jpg")}
      style={styles.background}
    >
      <SafeAreaView style={styles.overlay}>

        {/* BELA KARTICA */}
        <View style={styles.headerCard}>

          <View style={styles.headerRow}>
            <Text style={styles.title}>Dostupni bicikli</Text>

            <TouchableOpacity onPress={() => setLegendVisible(true)}>
              <Text style={styles.threeDots}>⋮</Text>
            </TouchableOpacity>
          </View>

          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* MAPA ISPOD NASLOVA */}
          {Platform.OS === "web" ? (
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              Mapa nije dostupna na web verziji aplikacije
            </Text>
          ) : loading ? (
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              Učitavanje bicikala...
            </Text>
          ) : (
            <View style={styles.mapContainer}>
              <MapView
                style={styles.map}
                initialRegion={{
                  latitude: bikes[0]?.latitude || 44.8723,
                  longitude: bikes[0]?.longitude || 20.6401,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                {/* BICIKL PINOVI */}
                {bikes.filter(b => b.status === "Dostupan").map((b, index) => {
                  const coords = offsetCoordinates(Number(b.latitude), Number(b.longitude), index);
                  return (
                    <Marker
                      key={b.id}
                      coordinate={coords}
                      pinColor={getPinColor(b.tip)}
                    >
                      <Callout>
                        <View style={{ width: 220, padding: 10, backgroundColor: 'white', borderRadius: 10, flexDirection: 'column' }}>
                          
                          {/* STATUS */}
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                            <View style={[styles.statusDot, { backgroundColor: "green" }]} />
                            <Text style={{ fontWeight: 'bold', fontSize: 16, color: "#334155" }}>
                              {b.status}
                            </Text>
                          </View>

                          <Text style={{ marginBottom: 2 }}>Bicikl ID: {b.id}</Text>
                          <Text style={{ marginBottom: 2 }}>Tip: {b.tip}</Text> 
                          <Text style={{ marginBottom: 2 }}>Lokacija: {b.lokacija}</Text>
                          <Text style={{ marginBottom: 2 }}>Cena: {b.cena} RSD/h</Text>
                          {userLocation && (
                            <Text style={{ marginBottom: 2 }}>
                              Udaljenost: {calculateDistance(userLocation, { latitude: Number(b.latitude), longitude: Number(b.longitude) })} km
                            </Text>
                          )}
                          
                        </View>
                      </Callout>
                    </Marker>
                  )
                })}

                {/* PARKING PINOVI */}
                {parkings
                  .filter(p => p.kapacitet > 0)
                  .map((p, index) => {
                    const coords = offsetCoordinates(Number(p.latitude), Number(p.longitude), index + bikes.length); 
                    
                    return (
                      <Marker
                        key={p.id}
                        coordinate={coords} 
                        pinColor={p.kapacitet > 0 ? "#333" : "#999"}
                      >
                        <Callout>
                          <View style={{ width: 220, padding: 10, backgroundColor: "white", borderRadius: 10 }}>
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
                          </View>
                        </Callout>
                      </Marker>
                    )
                  })}
              </MapView>
            </View>
          )}

          <Modal
            visible={legendVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setLegendVisible(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.legendContainer}>
                <Text style={styles.legendTitle}>Legenda bicikala</Text>

                <View style={styles.legendRow}>
                  <View style={[styles.colorCircle, { backgroundColor: "#033AA8" }]} />
                  <Text>Gradski</Text>
                </View>

                <View style={styles.legendRow}>
                  <View style={[styles.colorCircle, { backgroundColor: "green" }]} />
                  <Text>Električni</Text>
                </View>

                <View style={styles.legendRow}>
                  <View style={[styles.colorCircle, { backgroundColor: "orange" }]} />
                  <Text>Planinski</Text>
                </View>

                <View style={styles.legendRow}>
                  <View style={[styles.colorCircle, { backgroundColor: "#333" }]} />
                  <Text>Parking</Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setLegendVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Zatvori</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

        </View>
      </SafeAreaView>
    </ImageBackground>
  )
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
    marginTop: 5,
    alignItems: "center"
  },
  rentButtonText: {
    color: "#fff", 
    fontWeight: "bold",
    fontSize: 16
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  threeDots: {
    fontSize: 24,
    color: "#009EE7",
    paddingHorizontal: 5,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  legendContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    width: 250,
    alignItems: "flex-start",
  },

  legendTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#009EE7"
  },

  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  colorCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
  },

  closeButton: {
    alignSelf: "center",
    marginTop: 10,
    backgroundColor: "#009EE7",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  closeButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },

});
