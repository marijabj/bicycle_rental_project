import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import "./ChangePassword.css";

const ChangePassword = () => {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const username = storedUser ? JSON.parse(storedUser).username : "";

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const handleChangePassword = () => {
    if (!oldPass || !newPass || !confirmPass) {
      setMessageType("error");
      setMessage("Sva polja su obavezna.");
      return;
    }

    if (newPass !== confirmPass) {
      setMessageType("error");
      setMessage("Nova lozinka i potvrda lozinke se ne poklapaju.");
      return;
    }

    setLoading(true);

    fetch(`http://localhost:4000/admin/${username}`)
      .then(res => res.json())
      .then(user => {
        if (user.password !== oldPass) {
          setMessageType("error");
          setMessage("Stara lozinka nije tačna.");
          setLoading(false);
          return;
        }

        // update lozinke
        const updatedUser = { ...user, password: newPass };

        fetch(`http://localhost:4000/admin/update/${username}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedUser)
        })
          .then(res => {
            if (!res.ok) throw new Error("Greška pri čuvanju lozinke");
            return res.json();
          })
          .then(() => {
            localStorage.setItem("user", JSON.stringify(updatedUser));

            setOldPass("");
            setNewPass("");
            setConfirmPass("");

            navigate("/profil", { state: { success: true } });
          })
          .catch(err => {
            console.error(err);
            setMessageType("error");
            setMessage("Greška pri promeni lozinke.");
          })
          .finally(() => setLoading(false));
      })
      .catch(err => {
        console.error(err);
        setMessageType("error");
        setMessage("Greška pri dohvatanju korisnika.");
        setLoading(false);
      });
  };

  return (
    <Layout>
      <div className="profile-content">
        <div className="profile-title-card">
          <h2>PROMENA LOZINKE</h2>
          <div className="title-underline"></div>

          <div className="profile-card">

            <div className="profile-row input-row">
              <i className="bi bi-lock"></i>
              <input
                type="password"
                placeholder="Stara lozinka"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
              />
            </div>

            <div className="profile-row input-row">
              <i className="bi bi-key"></i>
              <input
                type="password"
                placeholder="Nova lozinka"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
              />
            </div>

            <div className="profile-row input-row">
              <i className="bi bi-check-circle"></i>
              <input
                type="password"
                placeholder="Potvrdi novu lozinku"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
              />
            </div>

            {message && (
              <div className={`message ${messageType}`}>
                {message}
              </div>
            )}

            <div className="profile-buttons">
              <button
                className="save-profile-btn"
                onClick={handleChangePassword}
                disabled={loading}
              >
                {loading ? "Čuvanje..." : "POTVRDI"}
              </button>

              <button className="cancel-btn" onClick={() => navigate(-1)}>
                OTKAŽI
              </button>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ChangePassword;
