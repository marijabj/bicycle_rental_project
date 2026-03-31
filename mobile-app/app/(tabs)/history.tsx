import { View, Text, StyleSheet, ImageBackground, FlatList, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HistoryScreen() {
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [username, setUsername] = useState<string | null>(null);
  const [bikes, setBikes] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  useEffect(() => {
    const fetchUsernameAndHistory = async () => {
      try {
        const storedUsername = await AsyncStorage.getItem('username');
        if (!storedUsername) {
          console.log("Username nije pronađen u AsyncStorage");
          return;
        }
        setUsername(storedUsername);

        const res = await fetch(`http://172.20.10.7:4000/rentals/history/${storedUsername}`);
        if (!res.ok) throw new Error("Greška pri učitavanju istorije");
        const data = await res.json();
        
        const finishedRents = data.filter((r: any) => r.kraj !== null);
        setHistoryData(finishedRents);

      } catch (err) {
        console.error(err);
      }
    };

    const fetchBikes = async () => {
      try {
        const res = await fetch("http://172.20.10.7:4000/bikes/get-bikes"); // zameni sa tvojim IP i portom
        if (!res.ok) throw new Error("Greška pri učitavanju bicikala");
        const data = await res.json();
        setBikes(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchBikes();

    fetchUsernameAndHistory();
  }, []);

  const getBikeType = (bikeId: string) => {
    const bike = bikes.find(b => b.id === bikeId);
    return bike ? bike.tip : "Gradski"; 
  };

  const getBikeColor = (type: string) => {
    switch (type) {
      case "Gradski": return "#033AA8";
      case "Elektricni": return "green";
      case "Planinski": return "orange";
      default: return "#333";
    }
  };

  const parseDate = (str: string) => {
    const isoStr = str.replace(
      /(\d+).(\d+).(\d+) (\d+):(\d+)/,
      "$3-$2-$1T$4:$5:00"
    );
    return new Date(isoStr);
  };

  const totalPages = Math.ceil(historyData.length / itemsPerPage);
  const paginatedData = historyData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <ImageBackground
      source={require("../../assets/images/background.jpg")}
      style={styles.background}
    >
      <View style={styles.overlay}>

        <View style={styles.profileCard}>

          {/* NASLOV */}
          <Text style={styles.title}>Istorija iznajmljivanja</Text>
          <LinearGradient
            colors={["#009EE7", "#00d4ff", "#009EE7"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />

          {/* LISTA */}
          <View style={styles.card}>
            <FlatList
              data={paginatedData}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const start = parseDate(item.pocetak);
                const end = parseDate(item.kraj);
                const diffMs = end.getTime() - start.getTime();
                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
                const durationText = `${hours.toString().padStart(2,"0")}:${minutes.toString().padStart(2,"0")}:${seconds.toString().padStart(2,"0")}`;

                return (
                  <View style={styles.row}>
                    <View style={[styles.statusCircle, { backgroundColor: getBikeColor(getBikeType(item.bicikl)) }]} />
                    <View style={styles.textBlock}>
                      <Text style={styles.bikeIdText}>Bicikl {item.bicikl}</Text>
                      <Text style={styles.dateTimeText}>
                        {item.pocetak} • {durationText}
                      </Text>
                    </View>
                    <Text style={styles.priceText}>{item.cena} RSD</Text>
                  </View>
                );
              }}
            />

            {/* PAGINACIJA */}
            <View style={styles.pagination}>
              {/* Strelica levo */}
              <TouchableOpacity
                disabled={currentPage === 1}
                onPress={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              >
                <Text style={styles.pageArrow}>‹</Text>
              </TouchableOpacity>

              {/* Brojevi stranica */}
              {Array.from({ length: totalPages }, (_, i) => (
                <TouchableOpacity key={i + 1} onPress={() => setCurrentPage(i + 1)}>
                  <Text style={currentPage === i + 1 ? styles.pageActive : styles.page}>
                    {i + 1}
                  </Text>
                </TouchableOpacity>
              ))}

              {/* Strelica desno */}
              <TouchableOpacity
                disabled={currentPage === totalPages}
                onPress={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              >
                <Text style={styles.pageArrow}>›</Text>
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
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },

  statusCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginRight: 12,
  },

  textBlock: {
    flex: 1,
  },

  dateText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  timeText: {
    color: "white",
    fontSize: 14,
    opacity: 0.85,
  },

  priceText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },

  page: {
    color: "white",
    marginHorizontal: 6,
    fontSize: 16,
  },

  pageActive: {
    color: "#009EE7",
    backgroundColor: "white",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginHorizontal: 6,
    fontWeight: "bold",
  },

  pageArrow: {
    color: "white",
    fontSize: 18,
    marginHorizontal: 8,
  },

  bikeIdText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "white",
  },

  dateTimeText: {
    color: "white",
    fontSize: 14,
    opacity: 0.85,
  },

});

