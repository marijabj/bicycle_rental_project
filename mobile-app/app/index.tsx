import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  TouchableOpacity,
  ImageBackground 
} from "react-native";
import { useRouter } from "expo-router";

export default function Index() {
  const router = useRouter();

  return (
    <ImageBackground
      source={require("../assets/images/background.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      {/* OVERLAY */}
      <View style={styles.overlay}>

        {/* LOGO BOX */}
        <View style={styles.logoBox}>
          <Image 
            source={require("../assets/images/logo.png")} 
            style={styles.logo} 
          />
        </View>


        {/* NASLOV */}
        <Text style={styles.title}>Dobro došli u GoBike!</Text>
        <Text style={styles.subtitle}>
          Tvoj grad. Tvoja vožnja. Tvoj bicikl.
        </Text>

        {/* DUGMAD */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.primaryButtonText}>PRIJAVA</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.secondaryButtonText}>REGISTRACIJA</Text>
          </TouchableOpacity>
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


  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 16,
    color: "#e5e7eb",
    marginBottom: 40,
    textAlign: "center",
  },

  buttonContainer: {
    width: "100%",
    gap: 15,
  },

  primaryButton: {
    backgroundColor: "#009EE7",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  secondaryButton: {
    backgroundColor: "#009EE7",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  secondaryButtonText: {
    color: "#e5e7eb",
    fontSize: 16,
    fontWeight: "bold",
  },

  logoBox: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },

  logo: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },

});



