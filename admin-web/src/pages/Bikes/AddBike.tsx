import React, { useState } from "react";
import "./AddBike.css";
import { useNavigate } from "react-router-dom";

const AddBike = () => {
  const navigate = useNavigate();

  const [location, setLocation] = useState("");
  const [type, setType] = useState("Gradski");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Dostupan");

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    setErrorMessage("");

    if (!location || !type || !price || !status) {
      setErrorMessage("Sva polja moraju biti popunjena.");
      return;
    }

    if (Number(price) <= 0) {
      setErrorMessage("Cena mora biti pozitivan broj.");
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/bikes/add-bike", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lokacija: location,
          tip: type,
          cena: Number(price),
          status
        })
      });

      const data = await response.json();

      navigate("/bicikli", { state: { success: true } });
      
    } catch (err) {
      console.error("Greška:", err);
      setErrorMessage("Došlo je do greške prilikom dodavanja bicikla.");
    }
  };

  return (
    <div className="addbike-page">
      <div className="addbike-overlay">
        <div className="addbike-card">

          <button className="close-btn" onClick={() => navigate("/bicikli")}>✕</button>

          <h2>DODAJ NOVI BICIKL</h2>

          {/* PORUKE */}
          {errorMessage && <div className="msg error">{errorMessage}</div>}

          <div className="form-group">
            <label>Lokacija bicikla</label>
            <input value={location} onChange={e => setLocation(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Tip bicikla</label>
            <select value={type} onChange={e => setType(e.target.value)}>
              <option>Gradski</option>
              <option>Planinski</option>
              <option>Električni</option>
            </select>
          </div>

          <div className="form-group">
            <label>Cena po satu (RSD)</label>
            <input type="number" min="1" step="1" value={price} onChange={e => setPrice(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option>Dostupan</option>
              <option>Iznajmljen</option>
              <option>Popravka</option>
              <option>Nedostupan</option>
            </select>
          </div>

          <div className="form-buttons">
            <button className="btn-save" onClick={handleSubmit}>SAČUVAJ</button>
            <button className="btn-cancel" onClick={() => navigate("/bicikli")}>OTKAŽI</button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AddBike;
