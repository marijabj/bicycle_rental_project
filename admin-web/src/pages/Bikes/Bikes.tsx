import React, { useEffect, useState, useMemo } from "react";
import Layout from "../../components/Layout";
import "./Bikes.css";
import { useLocation, useNavigate } from "react-router-dom";

interface Bicikl {
  id: string;
  lokacija: string;
  tip: string;
  cena: number;
  status: string;
  qrCode: string
}

const Bikes = () => {
  const [bicikliData, setBicikliData] = useState<Bicikl[]>([]);
  const [showMessage, setShowMessage] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [qrBike, setQrBike] = useState<Bicikl | null>(null);
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.success) {
      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 3000);

      navigate("/bicikli", { replace: true, state: {} });
    }

    if (location.state?.editedId) {
      setHighlightedId(location.state.editedId);

      // highlight nestaje posle 3s
      setTimeout(() => setHighlightedId(null), 3000);

      navigate("/bicikli", { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  useEffect(() => {
    let isMounted = true;

    const fetchBikes = () => {
      fetch("http://localhost:4000/bikes/get-bikes")
        .then(res => res.json())
        .then(data => {
          if (isMounted) setBicikliData(data);
        })
        .catch(err => console.error("Greška pri učitavanju bicikala:", err));
    };

    fetchBikes();

    const interval = setInterval(fetchBikes, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <Layout>
      <div className="bicikli-container">
        {showMessage && (
          <div className="success-message">
            ✅ Bicikl je uspešno dodat!
          </div>
        )}
        {highlightedId && (
          <div className="success-message">
            ✅ Bicikl je uspešno izmenjen!
          </div>
        )}
        <div className="controls-row" style={{display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center'}}>
          <input
            type="text"
            placeholder="Pretraga po lokaciji"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="form-control search-input"
            style={{maxWidth: 260}}
          />

          <div style={{display: 'flex', gap: '6px'}}>
            <button
              className={`sort-btn ${sortOrder === 'asc' ? 'active' : ''}`}
              onClick={() => setSortOrder(prev => prev === 'asc' ? null : 'asc')}
            >
              Sortiraj ID ↑
            </button>
            <button
              className={`sort-btn ${sortOrder === 'desc' ? 'active' : ''}`}
              onClick={() => setSortOrder(prev => prev === 'desc' ? null : 'desc')}
            >
              Sortiraj ID ↓
            </button>
          </div>
        </div>

        <table className="table table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Lokacija</th>
              <th>Tip</th>
              <th>RSD/h</th>
              <th>Status</th>
              <th>QR kod</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
          {useMemo(() => {
            const search = searchLocation.trim().toLowerCase();
            let arr = [...bicikliData];

            if (search) {
              arr = arr.filter((b) => b.lokacija.toLowerCase().includes(search));
            }

            if (sortOrder) {
              arr.sort((a, b) => {
                const na = parseInt(a.id as any, 10) || 0;
                const nb = parseInt(b.id as any, 10) || 0;
                return sortOrder === 'asc' ? na - nb : nb - na;
              });
            }

            return arr.map((b) => (
              <tr 
                key={b.id} 
                className={highlightedId === b.id ? "highlight-row" : ""}
              >
                <td>#{b.id}</td>
                <td>{b.lokacija}</td>
                <td>{b.tip}</td>
                <td>{b.cena}</td>
                <td>
                  <span
                    className={`status-dot ${
                      b.status === "Dostupan"
                        ? "green"
                        : b.status === "Iznajmljen"
                        ? "orange"
                        : b.status === "Popravka"
                        ? "red"
                        : b.status === "Nedostupan"
                        ? "gray"
                        : ""
                    }`}
                  ></span>
                </td>
                <td>
                  <button
                    className="btn btn-dark btn-sm ms-2"
                    onClick={() => setQrBike(b)}
                  >
                    Vidi
                  </button>
                </td>
                <td>
                  <button
                    className="btn btn-light btn-sm"
                    onClick={() => navigate(`/izmeni-bicikl/${b.id}`)}
                  >
                    Izmeni
                  </button>
                </td>
              </tr>
            ));
          }, [bicikliData, searchLocation, sortOrder, highlightedId, navigate, setQrBike])}
        </tbody>
        </table>

        {qrBike && (
          <div className="qr-modal">
            <div className="qr-card">
              <h4 className="qr-title">QR kod za bicikl #{qrBike.id}</h4>
              <img src={qrBike.qrCode} alt="QR kod" />
              <div className="add-bike-btn">
                <button className="btn btn-custom" onClick={() => setQrBike(null)}>Zatvori</button>
              </div>
            </div>
          </div>
        )}

        <div className="add-bike-btn">
          <button
            className="btn btn-custom"
            onClick={() => navigate("/dodaj-bicikl")}
          >
            Dodaj novi bicikl
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Bikes;
