import React, { useEffect, useState } from "react";
import "./EditParking.css";
import { useNavigate, useParams } from "react-router-dom";

const EditParking = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  // dohvati parking
  useEffect(() => {
    fetch(`http://localhost:4000/bikes/get-parking/${id}`)
      .then(res => res.json())
      .then(parking => {
        setLocation(parking.lokacija);
        setCapacity(parking.kapacitet);
      })
      .catch(err => {
        console.error(err);
        setErrorMessage("Greška pri učitavanju parkinga.");
      });
  }, [id]);

  // izmeni parking
  const handleSave = async () => {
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
      await fetch(`http://localhost:4000/bikes/update-parking/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lokacija: location,
          kapacitet: Number(capacity)
        })
      });

      navigate("/parkinzi", { state: { editedId: id } });
    } catch (err) {
      console.error(err);
      setErrorMessage("Greška pri izmeni parkinga.");
    }
  };

  return (
    <div className="modifybike-page">
      <div className="modifybike-overlay">
        <div className="modifybike-card">

          <button className="close-btn" onClick={() => navigate("/parkinzi")}>✕</button>

          <h2>IZMENI PARKING</h2>

          {/* PORUKE */}
          {errorMessage && <div className="msg error">{errorMessage}</div>}

          <div className="form-group">
            <label>Lokacija parkinga</label>
            <input value={location} onChange={e => setLocation(e.target.value)} />
          </div>

          <div className="form-group">
            <label>Kapacitet parkinga</label>
            <input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} />
          </div>

          <div className="form-buttons">
            <button className="btn-save" onClick={handleSave}>SAČUVAJ</button>
            <button className="btn-cancel" onClick={() => navigate("/parkinzi")}>OTKAŽI</button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default EditParking;
