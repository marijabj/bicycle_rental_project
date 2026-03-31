import React, { useEffect, useState } from "react";
import "./EditBike.css";
import { useNavigate, useParams } from "react-router-dom";

const EditBike = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [location, setLocation] = useState("");
  const [type, setType] = useState("Gradski");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Dostupan");

  const [errorMessage, setErrorMessage] = useState("");

  // dohvati bicikl
  useEffect(() => {
    fetch(`http://localhost:4000/bikes/${id}`)
      .then(res => res.json())
      .then(bike => {
        setLocation(bike.lokacija);
        setType(bike.tip);
        setPrice(bike.cena);
        setStatus(bike.status);
      })
      .catch(err => {
        console.error(err);
        setErrorMessage("Greška pri učitavanju bicikla.");
      });
  }, [id]);

  // izmeni bicikl
  const handleSave = async () => {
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
      await fetch(`http://localhost:4000/bikes/update-bike/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lokacija: location,
          tip: type,
          cena: Number(price),
          status
        })
      });

      navigate("/bicikli", { state: { editedId: id } });
    } catch (err) {
      console.error(err);
      setErrorMessage("Greška pri izmeni bicikla.");
    }
  };

  return (
    <div className="modifybike-page">
      <div className="modifybike-overlay">
        <div className="modifybike-card">

          <button className="close-btn" onClick={() => navigate("/bicikli")}>✕</button>

          <h2>IZMENI BICIKL</h2>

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
            <label>Cena po satu</label>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)} />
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
            <button className="btn-save" onClick={handleSave}>SAČUVAJ</button>
            <button className="btn-cancel" onClick={() => navigate("/bicikli")}>OTKAŽI</button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default EditBike;
