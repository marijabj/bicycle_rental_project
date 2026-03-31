import React, { useEffect, useState, useMemo } from 'react';
import Layout from '../../components/Layout';
import './Problems.css';

interface Problem {
  korisnik: string;
  bicikl: string;
  status: string;
  opis: string;
  slike: string[];
}

const Problems = () => {
  const [problemiData, setProblemiData] = useState<Problem[]>([]);
  const [selectedDetails, setSelectedDetails] = useState<Problem | null>(null)
  const [selectedToProcess, setSelectedToProcess] = useState<Problem | null>(null)

  const [searchKorisnik, setSearchKorisnik] = useState<string>("");
  const [searchBiciklId, setSearchBiciklId] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  const [imgIndex, setImgIndex] = useState(0);
  const [action, setAction] = useState<string>("");

  const [showMessage, setShowMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true; 
    const fetchProblems = () => {
      fetch("http://localhost:4000/problems/get-problems")
        .then(res => res.json())
        .then(data => {
          if (isMounted) setProblemiData(data);
        })
        .catch(err => console.error("Greška pri učitavanju problema:", err));
    };

    fetchProblems();

    // polling na svakih 5s
    const intervalId = setInterval(fetchProblems, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    setImgIndex(0);
  }, [selectedDetails]);

  const handleProcessProblem = () => {
    setErrorMessage("");

    if (!action) {
      setErrorMessage("Morate izabrati akciju za bicikl.");
      return;
    }

    fetch("http://localhost:4000/problems/process-problem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        biciklId: selectedToProcess?.bicikl,
        action: action
      })
    })
    .then(res => res.json())
    .then(data => {
      setProblemiData(prev => prev.map(p => {
        if (p.bicikl === selectedToProcess?.bicikl) {
          let newStatus = p.status;
          if (action === "maintenance" || action === "disable") newStatus = "U obradi";
          if (action === "resolved") newStatus = "Reseno";
          return { ...p, status: newStatus };
        }
        return p;
      }));

      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 3000);

      setSelectedToProcess(null);
      setAction("");
    })
    .catch(err => {
      console.error(err)
      setErrorMessage("Greška prilikom obrade problema. Pokušajte ponovo.");
    });
  };

  return (
    <Layout>
      <div className="problemi-container">
        {showMessage && (
          <div className="success-message">
            ✅ Uspešno ste odabrali opciju za rešavanje problema!
          </div>
        )}

        <div style={{display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center'}}>
          <input
            placeholder="Pretraga po korisniku"
            className="form-control"
            style={{maxWidth: 240}}
            value={searchKorisnik}
            onChange={(e) => setSearchKorisnik(e.target.value)}
          />
          <input
            placeholder="Pretraga po ID bicikla"
            className="form-control"
            style={{maxWidth: 180}}
            value={searchBiciklId}
            onChange={(e) => setSearchBiciklId(e.target.value)}
          />

          <div style={{display: 'flex', gap: 6}}>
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
              <th>Bicikl</th>
              <th>Korisnik</th>
              <th>Status</th>
              <th>Detalji</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {useMemo(() => {
              const sUser = searchKorisnik.trim().toLowerCase();
              const sBike = searchBiciklId.trim().toLowerCase();
              let arr = [...problemiData];

              if (sUser) arr = arr.filter(p => p.korisnik.toLowerCase().includes(sUser));
              if (sBike) arr = arr.filter(p => p.bicikl.toString().toLowerCase().includes(sBike));

              if (sortOrder) {
                arr.sort((a, b) => {
                  const na = parseInt(a.bicikl as any, 10) || 0;
                  const nb = parseInt(b.bicikl as any, 10) || 0;
                  return sortOrder === 'asc' ? na - nb : nb - na;
                });
              }

              return arr.map((i, index) => (
                <tr key={index}>
                  <td>#{i.bicikl}</td>
                  <td>{i.korisnik}</td>
                  <td>{i.status}</td>
                  <td>
                    <i
                      className="bi bi-eye eye-icon"
                      style={{ cursor: "pointer", fontSize: "1.2rem" }}
                      onClick={() => setSelectedDetails(i)}
                    ></i>
                  </td>
                  <td> {i.status !== "Reseno" && (
                    <button 
                      className="btn btn-light btn-sm"
                      onClick={() => setSelectedToProcess(i)}
                    >
                      Obradi
                    </button>
                  )}</td>
                </tr>
              ));
            }, [problemiData, searchKorisnik, searchBiciklId, sortOrder])}
          </tbody>
        </table>

        {/* POPUP */}
        {selectedDetails && (
          <div className="problem-popup-overlay">
            <div className="problem-popup-card">

              {/* X dugme */}
              <button className="popup-close" onClick={() => setSelectedDetails(null)}>✕</button>

              <h2>DETALJI PROBLEMA</h2>

              <div className="problem-info">
                <p><b>Status:</b> {selectedDetails.status}</p>
                <p><b>Opis:</b>
                 &nbsp; {selectedDetails.opis}
                </p>
              </div>

              {/* GALERIJA SLIKA */}
              <div className="problem-gallery">

                {/* STRELICA LEVO */}
                <button
                  className="gallery-arrow"
                  onClick={() => setImgIndex((prev) =>
                    (prev - 1 + selectedDetails.slike.length) % selectedDetails.slike.length
                  )}
                >
                  ❮
                </button>

                {/* LEVA PREVIEW */}
                <img
                  src={`http://localhost:4000${selectedDetails.slike[(imgIndex - 1 + selectedDetails.slike.length) % selectedDetails.slike.length]}`}
                  className="problem-side-img"
                  onClick={() => setImgIndex((prev) =>
                    (prev - 1 + selectedDetails.slike.length) % selectedDetails.slike.length
                  )}
                />

                {/* GLAVNA SLIKA */}
                <img
                  src={`http://localhost:4000${selectedDetails.slike[imgIndex]}`}
                  className="problem-main-img"
                />

                {/* DESNA PREVIEW */}
                <img
                  src={`http://localhost:4000${selectedDetails.slike[(imgIndex + 1) % selectedDetails.slike.length]}`}
                  className="problem-side-img"
                  onClick={() => setImgIndex((prev) =>
                    (prev + 1) % selectedDetails.slike.length
                  )}
                />

                {/* STRELICA DESNO */}
                <button
                  className="gallery-arrow"
                  onClick={() => setImgIndex((prev) =>
                    (prev + 1) % selectedDetails.slike.length
                  )}
                >
                  ❯
                </button>

              </div>

            </div>
          </div>
        )}

        {/* POPUP */}
        {selectedToProcess && (
          <div className="problem-popup-overlay">
            <div className="problem-popup-card">

              <button className="popup-close" onClick={() => setSelectedToProcess(null)}>✕</button>

              {errorMessage && (
                <div className="error-message">
                 {errorMessage}
                </div>
              )}

              <h3>Na osnovu prijavljenog problema potrebno je odabrati dalju aktivnost za ovaj bicikl:</h3>

              <div className="radio-group">
                <label>
                  <input 
                    type="radio" 
                    name="action" 
                    value="maintenance"
                    onChange={(e) => setAction(e.target.value)}
                  />
                  Pošalji bicikl na održavanje
                </label>

                <label>
                  <input 
                    type="radio" 
                    name="action" 
                    value="disable"
                    onChange={(e) => setAction(e.target.value)}
                  />
                  Privremeno isključi bicikl iz sistema
                </label>

                <label>
                  <input 
                    type="radio" 
                    name="action" 
                    value="resolved"
                    onChange={(e) => setAction(e.target.value)}
                  />
                  Označi problem kao rešen
                </label>
              </div>

              <div className="popup-actions">
                <button 
                  className="popup-btn confirm"
                  onClick={() => handleProcessProblem()}
                >
                  POTVRDI
                </button>

                <button 
                  className="popup-btn cancel"
                  onClick={() => setSelectedToProcess(null)}
                >
                  OTKAZI
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Problems;
