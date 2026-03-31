import React, { useState } from "react";
import "./AddParking.css";
import { useNavigate } from "react-router-dom";

const AddParking = () => {
  const navigate = useNavigate();

  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    setErrorMessage("");

    if (!location || !capacity) {
      setErrorMessage("Sva polja moraju biti popunjena.");
      return;
    }

    if (Number(capacity) <= 0) {
      setErrorMessage("Kapacitet mora biti pozitivan broj.");
      return;
    }

    try {
      const response = await fetch("http://localhost:4000/bikes/add-parking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lokacija: location,
          kapacitet: Number(capacity)
        })
      });

      const data = await response.json();

      navigate("/parkinzi", { state: { success: true } });
      
    } catch (err) {
      console.error("Greška:", err);
      setErrorMessage("Došlo je do greške prilikom dodavanja parkinga.");
    }
  };

  return (
    <div className="addbike-page">
      <div className="addbike-overlay">
        <div className="addbike-card">

          <button className="close-btn" onClick={() => navigate("/parkinzi")}>✕</button>

          <h2>DODAJ NOVI PARKING</h2>

          {/* PORUKE */}
          {errorMessage && <div className="msg error">{errorMessage}</div>}

          <div className="form-group">
            <label>Lokacija parkinga</label>
            <input value={location} onChange={e => setLocation(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Kapacitet parkinga</label>
            <input type="number" min="1" value={capacity} onChange={e => setCapacity(e.target.value)} />
          </div>

          <div className="form-buttons">
            <button className="btn-save" onClick={handleSubmit}>SAČUVAJ</button>
            <button className="btn-cancel" onClick={() => navigate("/parkinzi")}>OTKAŽI</button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AddParking;
