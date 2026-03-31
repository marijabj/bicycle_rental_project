import { 
  View, 
  Text, 
  StyleSheet, 
  ImageBackground, 
  TouchableOpacity, 
  Image, 
  Alert 
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function BikeReturnScreen() {
  const router = useRouter();
  const { rentId, parkingId, trajanje, cena } = useLocalSearchParams();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [parking, setParking] = useState<any>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!parkingId) return;

    const loadParking = async () => {
      try {
        const res = await fetch(`http://172.20.10.7:4000/bikes/get-parking/${parkingId}`);
        const data = await res.json();
        setParking(data);
      } catch (err) {
        console.log("Parking fetch error", err);
      }
    };

    loadParking();
  }, [parkingId]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setErrorMsg("Potrebna je dozvola za kameru");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: false,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);
      setErrorMsg(null);
    } else {
      setErrorMsg("Morate slikati bicikl");
    }
  };

  const finishRent = async () => {
    if (!photoUri) {
      Alert.alert("Greška", "Morate slikati bicikl");
      return;
    }

    const formData = new FormData();
    const pid = Array.isArray(parkingId) ? parkingId[0] : parkingId;
    const price = Array.isArray(cena) ? cena[0] : cena;

    formData.append("parkingId", pid);
    formData.append("ukupnaCena", price);
    if (photoUri) {
      const filename = photoUri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename || "");
      const type = match ? `image/${match[1]}` : "image";
      
      formData.append("photo", {
        uri: photoUri,
        name: filename,
        type: "image/jpeg",
      } as any);
    }

    try {
      const res = await fetch(`http://172.20.10.7:4000/rentals/finish/${rentId}`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setSuccessMsg("Bicikl je uspešno vraćen");
        setErrorMsg(null);

        setTimeout(() => {
          router.replace("/(tabs)/activeRenting");
        }, 1500);
      } else {
        setErrorMsg("Nešto nije u redu na serveru");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Greška servera – proveri konekciju");
    }
  };

  useEffect(() => {
    if (errorMsg) {
      const t = setTimeout(() => setErrorMsg(null), 3000);
      return () => clearTimeout(t);
    }
  }, [errorMsg]);

  return (
    <ImageBackground
      source={require("../assets/images/background.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay}>

        <View style={styles.profileCard}>
          {/* ERROR MESSAGE */}
          {errorMsg && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* SUCCESS MESSAGE */}
          {successMsg && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{successMsg}</Text>
            </View>
          )}

          {/* NASLOV */}
          <View style={styles.header}>
              <TouchableOpacity onPress={() => router.push({
                  pathname: "/parkingMap",
                  params: { rentId, parkingId, trajanje, cena }
              })}>
                <Ionicons name="arrow-back" size={24} color="#009EE7" />
              </TouchableOpacity>
  
              <Text style={styles.title}>Vracanje bicikla</Text>
              
            </View>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* GLAVNA KARTICA */}
          <View style={styles.card}>

            <Text style={styles.label}>Izabrani parking</Text>
            <Text style={styles.value}>
              {parking ? parking.lokacija : "Učitavanje..."}
            </Text>

            <Text style={styles.label}>Trajanje vožnje</Text>
            <Text style={styles.value}>{trajanje}</Text>

            <Text style={styles.label}>Ukupna cena</Text>
            <Text style={styles.value}>{cena} RSD</Text>

            {/* SLIKA */}
            {photoUri && <Image source={{ uri: photoUri }} style={styles.photo} />}

            {/* SLIKANJE */}
            <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
              <Ionicons 
                name={photoUri ? "checkmark-circle-outline" : "camera-outline"} 
                size={22} 
                color={photoUri ? "#00ff00" : "#009EE7"} 
              />
              <Text style={styles.photoText}>
                {photoUri ? "Slika dodata" : "Slikaj bicikl"}
              </Text>
            </TouchableOpacity>

            {/* VRATI BICIKL */}
            {photoUri && (
              <TouchableOpacity style={styles.submitButton} onPress={finishRent}>
                <Text style={styles.submitText}>Vrati bicikl</Text>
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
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
  },

  label: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },

  value: {
    color: "white",
    fontSize: 18,
    marginBottom: 12,
  },

  photo: {
    width: "100%",
    height: 220,
    borderRadius: 15,
    marginVertical: 12,
  },

  photoButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    padding: 12,
    borderRadius: 12,
    justifyContent: "center",
    marginBottom: 15,
  },

  photoText: {
    color: "#009EE7",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },

  submitButton: {
    backgroundColor: "#00d400",
    padding: 14,
    borderRadius: 20,
    alignItems: "center",
  },

  submitText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  errorBox: {
    backgroundColor: "#ff3b3b",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  errorText: {
    color: "white",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  successBox: {
    backgroundColor: "#16a34a",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },

  successText: {
    color: "white",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

});
