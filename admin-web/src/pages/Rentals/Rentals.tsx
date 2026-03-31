import React, { useEffect, useState, useMemo } from 'react';
import Layout from '../../components/Layout';
import './Rentals.css';
import cityBike from "../../assets/gradski.jpg";
import mountainBike from "../../assets/planinski.jpg";
import electricBike from "../../assets/elektricni.webp";
import maleUser from "../../assets/male.png";
import femaleUser from "../../assets/female.png";

interface Rental {
  id: string,
  korisnik: string,
  pol: string,
  email: string,
  telefon: string,
  bicikl: string,
  tipBicikla: string,
  cenaPoSatu: number,
  pocetak: string,
  kraj: string | null,
  cena: number,
  slika?: string
}

const getBikeImage = (tip: string) => {
  switch (tip) {
    case "Gradski":
      return cityBike;
    case "Planinski":
      return mountainBike;
    case "Elektricni":
      return electricBike;
    default:
      return cityBike; // fallback
  }
};

const getUserImage = (pol: string) => {
  switch (pol) {
    case "Muško":
      return maleUser;
    case "Žensko":
      return femaleUser;
    default:
      return ""; // fallback
  }
};

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "";

  // if already in dd.mm.yyyy hh:mm format, normalize and return
  const dmRegex = /^(\d{1,2})\.(\d{1,2})\.(\d{4}) (\d{1,2}):(\d{2})$/;
  const dmMatch = dateString.match(dmRegex);
  if (dmMatch) {
    const day = dmMatch[1].padStart(2, "0");
    const month = dmMatch[2].padStart(2, "0");
    const year = dmMatch[3];
    const hours = dmMatch[4].padStart(2, "0");
    const minutes = dmMatch[5].padStart(2, "0");
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  }

  // try parsing as ISO or other parseable format
  const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString; // fallback to original

    const day = d.getDate().toString().padStart(2, "0");
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const year = d.getFullYear();
    const hours = d.getHours().toString().padStart(2, "0");
    const minutes = d.getMinutes().toString().padStart(2, "0");
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  };

  const parseDate = (dateString?: string | null): Date | null => {
    if (!dateString) return null;

    const dmRegex = /^(\d{1,2})\.(\d{1,2})\.(\d{4}) (\d{1,2}):(\d{2})$/;
    const dmMatch = dateString.match(dmRegex);
    if (dmMatch) {
      const day = dmMatch[1].padStart(2, "0");
      const month = dmMatch[2].padStart(2, "0");
      const year = dmMatch[3];
      const hours = dmMatch[4].padStart(2, "0");
      const minutes = dmMatch[5].padStart(2, "0");
      const iso = `${year}-${month}-${day}T${hours}:${minutes}:00`;
      const d = new Date(iso);
      if (!isNaN(d.getTime())) return d;
    }

    // fallback to Date parser (ISO or other parseable formats)
    const parsed = new Date(dateString as string);
    if (!isNaN(parsed.getTime())) return parsed;

    return null;
  };

  const computeDurationMs = (startStr?: string, endStr?: string | null): number | null => {
    const start = parseDate(startStr);
    if (!start) return null;

    const end = parseDate(endStr) || new Date(); // if end missing, consider now
    let diff = end.getTime() - start.getTime();
    if (isNaN(diff) || diff < 0) diff = 0; // guard against invalid or negative
    return diff;
  };

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

const Rentals = () => {
  const [iznajmljivanjaData, setIznajmljivanjaData] = useState<Rental[]>([])
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null)
  const [searchKorisnik, setSearchKorisnik] = useState<string>("");
  const [searchBiciklId, setSearchBiciklId] = useState<string>("");
  const [sortField, setSortField] = useState<"pocetak" | "kraj" | "cena" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc" | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/rentals/get-rentals")
    .then(res => res.json())
    .then(data => setIznajmljivanjaData(data))
    .catch(err => console.error("Greška pri učitavanju problema:", err));
  }, []);

  return (
    <Layout>
      <div className="iznajmljivanja-container">
        <div style={{display: 'flex', gap: 8, margin: '10px 0', alignItems: 'center'}}>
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

          <div style={{display:'flex', gap:6}}>
            <button
              className={`sort-btn ${sortField === 'pocetak' && sortOrder === 'asc' ? 'active' : ''}`}
              onClick={() => { setSortField('pocetak'); setSortOrder(prev => prev === 'asc' ? null : 'asc'); }}
            >Početak ↑</button>

            <button
              className={`sort-btn ${sortField === 'pocetak' && sortOrder === 'desc' ? 'active' : ''}`}
              onClick={() => { setSortField('pocetak'); setSortOrder(prev => prev === 'desc' ? null : 'desc'); }}
            >Početak ↓</button>

            <button
              className={`sort-btn ${sortField === 'kraj' && sortOrder === 'asc' ? 'active' : ''}`}
              onClick={() => { setSortField('kraj'); setSortOrder(prev => prev === 'asc' ? null : 'asc'); }}
            >Kraj ↑</button>

            <button
              className={`sort-btn ${sortField === 'kraj' && sortOrder === 'desc' ? 'active' : ''}`}
              onClick={() => { setSortField('kraj'); setSortOrder(prev => prev === 'desc' ? null : 'desc'); }}
            >Kraj ↓</button>

            <button
              className={`sort-btn ${sortField === 'cena' && sortOrder === 'asc' ? 'active' : ''}`}
              onClick={() => { setSortField('cena'); setSortOrder(prev => prev === 'asc' ? null : 'asc'); }}
            >Cena ↑</button>

            <button
              className={`sort-btn ${sortField === 'cena' && sortOrder === 'desc' ? 'active' : ''}`}
              onClick={() => { setSortField('cena'); setSortOrder(prev => prev === 'desc' ? null : 'desc'); }}
            >Cena ↓</button>
          </div>
        </div>
        <table className="table table-hover">
          <thead>
            <tr>
              <th>Korisnik</th>
              <th>Bicikl</th>
              <th>Početak</th>
              <th>Kraj</th>
              <th>Cena (RSD)</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {useMemo(() => {
              const sUser = searchKorisnik.trim().toLowerCase();
              const sBike = searchBiciklId.trim().toLowerCase();
              let arr = [...iznajmljivanjaData];

              if (sUser) arr = arr.filter(r => r.korisnik.toLowerCase().includes(sUser));
              if (sBike) arr = arr.filter(r => r.bicikl.toString().toLowerCase().includes(sBike));

              if (sortField && sortOrder) {
                arr.sort((a, b) => {
                  let va: number | string = '';
                  let vb: number | string = '';

                  if (sortField === 'cena') {
                    va = a.cena || 0;
                    vb = b.cena || 0;
                    return sortOrder === 'asc' ? (va as number) - (vb as number) : (vb as number) - (va as number);
                  }

                  // date fields
                  const da = parseDate(sortField === 'pocetak' ? a.pocetak : a.kraj as any);
                  const db = parseDate(sortField === 'pocetak' ? b.pocetak : b.kraj as any);

                  // treat null/ongoing (kraj === null) as far future for ascending so they appear last
                  const ta = da ? da.getTime() : (sortOrder === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
                  const tb = db ? db.getTime() : (sortOrder === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);

                  return sortOrder === 'asc' ? ta - tb : tb - ta;
                });
              }

              return arr.map((i, index) => (
                <tr key={index}>
                  <td>{i.korisnik}</td>
                  <td>#{i.bicikl}</td>
                  <td>{formatDate(i.pocetak)}</td>
                  <td>{i.kraj ? formatDate(i.kraj) : "-"}</td>
                  <td>{i.cena} RSD</td>
                  <td>
                    <button
                      className="btn btn-light btn-sm"
                      onClick={() => setSelectedRental(i)}
                    >
                      Detalji
                    </button>
                  </td>
                </tr>
              ));
            }, [iznajmljivanjaData, searchKorisnik, searchBiciklId, sortField, sortOrder])}
          </tbody>
        </table>

        {/* POPUP */}
        {selectedRental && (
          <div className="rental-popup-overlay">
            <div className="rental-popup-card">

              <button className="popup-close" onClick={() => setSelectedRental(null)}>✕</button>

              <h2>DETALJI IZNJAMLJIVANJA</h2>

              <div className="popup-top">
                <div className="popup-user">
                  <img 
                    src={getUserImage(selectedRental.pol)} 
                    alt={selectedRental.pol} 
                    className="popup-user-img"
                  />
                  <div>
                    <h4>{selectedRental.korisnik}</h4>
                    <p>{selectedRental.email}</p> 
                    <p>{selectedRental.telefon}</p> 
                  </div>
                </div>

                <div className="popup-bike">
                  <img 
                    src={getBikeImage(selectedRental.tipBicikla)} 
                    alt={selectedRental.tipBicikla} 
                    className="popup-bike-img"
                  />
                  <div>
                    <h4>#{selectedRental.bicikl}</h4>
                    <p>{selectedRental.tipBicikla}</p> 
                    <p>{selectedRental.cenaPoSatu} RSD/h</p> 
                  </div>
                </div>
              </div>

              <div className="popup-info">
                <p><b>Vreme početka:</b> {formatDate(selectedRental.pocetak)}</p>
                <p><b>Vreme završetka:</b> {formatDate(selectedRental.kraj)}</p>
                <p>
                  <b>Trajanje vožnje:</b>{" "}
                  {selectedRental.kraj ? (() => {
                    const start = new Date(selectedRental.pocetak.replace(/(\d+).(\d+).(\d+) (\d+):(\d+)/, "$3-$2-$1T$4:$5:00"));
                    const end = new Date(selectedRental.kraj!.replace(/(\d+).(\d+).(\d+) (\d+):(\d+)/, "$3-$2-$1T$4:$5:00"));
                    const diffMs = end.getTime() - start.getTime();
                    const hours = Math.floor(diffMs / (1000 * 60 * 60));
                    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
                    return `${hours.toString().padStart(2,"0")}:${minutes.toString().padStart(2,"0")}:${seconds.toString().padStart(2,"0")}`;
                  })() : "-"}
                </p>
                <p><b>Ukupna cena:</b> {selectedRental.cena} RSD</p>
              </div>

              {selectedRental.slika && (
                <div className="popup-rental-image-section">
                  <h4>Fotografija bicikla</h4>
                  <img
                    src={`http://localhost:4000${selectedRental.slika}`}
                    alt="Rental slika"
                    className="popup-rental-image"
                  />
                </div>
              )}

              <button className="popup-btn" onClick={() => setSelectedRental(null)}>ZATVORI</button>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
};

export default Rentals;
