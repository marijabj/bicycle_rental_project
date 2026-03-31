import { View, Text, StyleSheet, ImageBackground, TouchableOpacity } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ScanScreen() {
  const [username, setUsername] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [bikeId, setBikeId] = useState<string | null>(null);

  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text>Kamera dozvola je potrebna</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: "blue" }}>Dozvoli kameru</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleScan = ({ data }: { data: string }) => {
    const parsed = JSON.parse(data); 
    setBikeId(parsed.bikeId); 
    setScanned(true);
  };

  const handleStartRide = async () => {
    if (!bikeId) return;

    try {
      const storedUsername = await AsyncStorage.getItem('username');
      if (!storedUsername) {
        setMessageText("Korisnik nije pronađen!");
        setMessageType("error");
        setShowMessage(true);
        setTimeout(() => setShowMessage(false), 3000);
        return;
      }
      setUsername(storedUsername);

      const res = await fetch(`http://172.20.10.7:4000/rentals/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bikeId, username: storedUsername }),
      });

      if (res.ok) {
        setMessageText("Vožnja započeta!");
        setMessageType("success");
        setShowMessage(true);
        setTimeout(() => setShowMessage(false), 3000);

        setScanned(false);
        setBikeId(null);
      } else {
        const errData = await res.json();
        setMessageText(errData.message || "Greška pri započinjanju vožnje.");
        setMessageType("error");
        setShowMessage(true);
        setTimeout(() => setShowMessage(false), 3000);
      }
    } catch (err) {
      console.error(err);
      setMessageText("Greška pri konekciji sa serverom.");
      setMessageType("error");
      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 3000);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/background.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay}>

        <View style={styles.profileCard}>
          {showMessage && (
            <View style={[styles.messageBox, messageType === "success" ? styles.success : styles.error]}>
              <Text style={styles.messageText}>{messageText}</Text>
            </View>
          )}
          
          {/* NASLOV */}
          <Text style={styles.title}>Skeniraj QR kod bicikla</Text>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* KAMERA KARTICA */}
          <View style={styles.card}>

            <View style={styles.cameraContainer}>
              <CameraView
                style={styles.camera}
                onBarcodeScanned={scanned ? undefined : handleScan}
                barcodeScannerSettings={{
                  barcodeTypes: ["qr"],
                }}
              />
            </View>

            {/* REZULTAT */}
            {bikeId && (
              <Text style={styles.infoText}>Bicikl ID: {bikeId}</Text>
            )}

            {/* DUGME */}
            {bikeId && (
              <TouchableOpacity style={styles.startButton} onPress={handleStartRide}>
                <Text style={styles.startText}>Započni vožnju</Text>
              </TouchableOpacity>
            )}

            {scanned && (
              <TouchableOpacity onPress={() => { setScanned(false); setBikeId(null); }}>
                <Text style={styles.rescanText}>Skeniraj ponovo</Text>
              </TouchableOpacity>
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
    padding: 15,
    alignItems: "center",
  },

  cameraContainer: {
    width: "100%",
    height: 220,
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "white",
  },

  camera: {
    flex: 1,
  },

  infoText: {
    color: "white",
    fontSize: 18,
    marginTop: 15,
    fontWeight: "bold",
  },

  startButton: {
    marginTop: 15,
    backgroundColor: "white",
    paddingHorizontal: 35,
    paddingVertical: 12,
    borderRadius: 25,
  },

  startText: {
    color: "#009EE7",
    fontSize: 16,
    fontWeight: "bold",
  },

  rescanText: {
    color: "white",
    marginTop: 10,
    textDecorationLine: "underline",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  messageBox: {
    padding: 10,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: "center",
  },
  success: {
    backgroundColor: "#22c55e",
  },
  error: {
    backgroundColor: "#ef4444",
  },
  messageText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  
});
