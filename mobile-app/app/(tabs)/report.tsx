import { 
  View, 
  Text, 
  StyleSheet, 
  ImageBackground, 
  TextInput, 
  TouchableOpacity, 
  Platform,
  KeyboardAvoidingView,
  ScrollView
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ReportProblemScreen() {
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [bikeId, setBikeId] = useState("");

  const [showMessage, setShowMessage] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const handleAddPhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      alert("Potrebna je dozvola za kameru!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri); 
    }
  };

  const handleSubmit = async () => {
    if (!bikeId || !description) {
      setMessageText("Morate uneti ID bicikla i opis problema!");
      setMessageType("error");
      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 3000);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("bicikl", bikeId);
      const username = await AsyncStorage.getItem("username");
      formData.append("korisnik", username || "nepoznat");
      formData.append("opis", description);
      formData.append("status", "Novi");

      if (image) {
        const uriParts = image.split("/");
        const fileName = uriParts[uriParts.length - 1];
        formData.append("slike", {
          uri: image,
          name: fileName,
          type: "image/jpeg"
        } as any);
      }

      const res = await fetch("http://172.20.10.7:4000/problems/add-problem", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.poruka || "Greška pri prijavi problema");

      setMessageText("Problem uspešno prijavljen!");
      setMessageType("success");
      setShowMessage(true);

      setBikeId("");
      setDescription("");
      setImage(null);

      setTimeout(() => setShowMessage(false), 3000);

    } catch (err) {
      console.error(err);
      setMessageText("Došlo je do greške pri prijavi!");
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
          {showMessage && (
            <View style={[styles.messageBox, messageType === "success" ? styles.success : styles.error]}>
              <Text style={styles.messageText}>{messageText}</Text>
            </View>
          )}

          {/* NASLOV */}
          <Text style={styles.title}>Prijava problema</Text>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* GLAVNA KARTICA */}
          <View style={styles.card}>

            {/* BICIKL */}
            {/* ID BICIKLA */}
            <Text style={styles.label}>ID bicikla</Text>
            <TextInput
              placeholder="Unesite ID bicikla (npr. 007)"
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={bikeId}
              onChangeText={setBikeId}
              style={styles.input}
            />

            {/* OPIS PROBLEMA */}
            <Text style={styles.label}>Opis problema</Text>
            <TextInput
              placeholder="Unesite detaljan opis problema..."
              placeholderTextColor="rgba(255,255,255,0.7)"
              multiline
              numberOfLines={5}
              value={description}
              onChangeText={setDescription}
              style={styles.textArea}
            />

            {/* DODAJ SLIKU */}
            <TouchableOpacity style={styles.photoButton} onPress={handleAddPhoto}>
              <Ionicons 
                name={image ? "checkmark-circle-outline" : "camera-outline"} 
                size={22} 
                color={image ? "#00ff00" : "#009EE7"} 
              />
              <Text style={styles.photoText}>
                {image ? "Slika dodata" : "Dodaj fotografiju"}
              </Text>
            </TouchableOpacity>

            {/* PRIJAVI */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitText}>Prijavi problem</Text>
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
  },

  label: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 12,
    color: "white",
    fontSize: 16,
    marginBottom: 15,
  },

  textArea: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 12,
    color: "white",
    fontSize: 16,
    height: 120,
    textAlignVertical: "top",
    marginBottom: 15,
  },

  photoButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    padding: 12,
    borderRadius: 12,
    justifyContent: "center",
    marginBottom: 20,
  },

  photoText: {
    color: "#009EE7",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },

  submitButton: {
    backgroundColor: "#009EE7",
    padding: 14,
    borderRadius: 20,
    alignItems: "center",
  },

  submitText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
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

