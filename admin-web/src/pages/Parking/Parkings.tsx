import React, { useEffect, useState, useMemo } from "react";
import Layout from "../../components/Layout";
import "./Parkings.css";
import { useLocation, useNavigate } from "react-router-dom";

interface Parking {
  id: string;
  lokacija: string;
  kapacitet: number;
}

const Parkings = () => {
  const [parkinziData, setParkinziData] = useState<Parking[]>([]);
  const [showMessage, setShowMessage] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ helper za broj iz ID (p001 → 1)
  const getNumberFromId = (id: string) => {
    const match = id.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  };

  // success / highlight poruke
  useEffect(() => {
    if (location.state?.success) {
      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 3000);
      navigate("/parkinzi", { replace: true, state: {} });
    }

    if (location.state?.editedId) {
      setHighlightedId(location.state.editedId);
      setTimeout(() => setHighlightedId(null), 3000);
      navigate("/parkinzi", { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  // auto refresh parkings (real-time polling)
  useEffect(() => {
    let isMounted = true;

    const fetchParkings = () => {
      fetch("http://localhost:4000/bikes/get-parkings")
        .then(res => res.json())
        .then(data => {
          if (isMounted) setParkinziData(data);
        })
        .catch(err => console.error("Greška pri učitavanju parkinga:", err));
    };

    fetchParkings();
    const interval = setInterval(fetchParkings, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // ✅ FILTER + SORT
  const filteredParkings = useMemo(() => {
    const search = searchLocation.trim().toLowerCase();
    let arr = [...parkinziData];

    if (search) {
      arr = arr.filter(p =>
        p.lokacija.toLowerCase().includes(search)
      );
    }

    if (sortOrder) {
      arr.sort((a, b) => {
        const na = getNumberFromId(a.id);
        const nb = getNumberFromId(b.id);
        return sortOrder === "asc" ? na - nb : nb - na;
      });
    }

    return arr;
  }, [parkinziData, searchLocation, sortOrder]);

  return (
    <Layout>
      <div className="bicikli-container">

        {showMessage && (
          <div className="success-message">
            ✅ Parking je uspešno dodat!
          </div>
        )}

        {highlightedId && (
          <div className="success-message">
            ✅ Parking je uspešno izmenjen!
          </div>
        )}

        {/* SEARCH + SORT */}
        <div className="controls-row" style={{ display: "flex", gap: "8px", marginBottom: "12px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Pretraga po lokaciji"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="form-control search-input"
            style={{ maxWidth: 260 }}
          />

          <div style={{ display: "flex", gap: "6px" }}>
            <button
              className={`sort-btn ${sortOrder === "asc" ? "active" : ""}`}
              onClick={() => setSortOrder(prev => prev === "asc" ? null : "asc")}
            >
              Sortiraj ID ↑
            </button>

            <button
              className={`sort-btn ${sortOrder === "desc" ? "active" : ""}`}
              onClick={() => setSortOrder(prev => prev === "desc" ? null : "desc")}
            >
              Sortiraj ID ↓
            </button>
          </div>
        </div>

        {/* TABLE */}
        <table className="table table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Lokacija</th>
              <th>Kapacitet</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filteredParkings.map((p) => (
              <tr
                key={p.id}
                className={highlightedId === p.id ? "highlight-row" : ""}
              >
                <td>#{p.id}</td>
                <td>{p.lokacija}</td>
                <td>{p.kapacitet}</td>
                <td>
                  <button
                    className="btn btn-light btn-sm"
                    onClick={() => navigate(`/izmeni-parking/${p.id}`)}
                  >
                    Izmeni
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ADD BUTTON */}
        <div className="add-bike-btn">
          <button
            className="btn btn-custom"
            onClick={() => navigate("/dodaj-parking")}
          >
            Dodaj novi parking
          </button>
        </div>

      </div>
    </Layout>
  );
};

export default Parkings;