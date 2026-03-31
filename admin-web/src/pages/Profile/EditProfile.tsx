import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import "./EditProfile.css";

interface User {
  username: string;
  imePrezime: string;
  telefon: string;
  email: string;
  password?: string;
  uloga: string;
}

const EditProfile = () => {
  const navigate = useNavigate();
  const storedUser = localStorage.getItem("user");
  const username = storedUser ? JSON.parse(storedUser).username : "";

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // za formu
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    if (!username) return;

    fetch(`http://localhost:4000/admin/${username}`)
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setName(data.imePrezime);
        setPhone(data.telefon);
        setEmail(data.email);
        setPassword(data.password || "");
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [username]);

  if (loading) return <Layout><p>Učitavanje...</p></Layout>;
  if (!user) return <Layout><p>Korisnik nije pronađen</p></Layout>;

  const handleSave = () => {
    const updatedUser = {
      ...user,
      imePrezime: name,
      telefon: phone,
      email: email,
      password: password
    };

    fetch(`http://localhost:4000/admin/update/${username}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedUser)
    })
      .then(res => {
        if (!res.ok) throw new Error("Greška pri čuvanju podataka");
        return res.json();
      })
      .then(() => {
        setShowMessage(true);
        setTimeout(() => setShowMessage(false), 3000);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      })
      .catch(err => console.error(err));
  };

  const handleCancel = () => {
    navigate("/profil");
  };

  return (
    <Layout>
      <div className="profile-content">
        <div className="profile-title-card">
          <h2>MOJ PROFIL</h2>
          <div className="title-underline"></div>

          <div className="profile-card">
            <EditRow icon="bi-person">
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </EditRow>

            <EditRow icon="bi-telephone">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </EditRow>

            <EditRow icon="bi-envelope">
              <input value={email} onChange={(e) => setEmail(e.target.value)} />
            </EditRow>

            <div className="profile-buttons">
              <button className="save-profile-btn" onClick={handleSave}>
                Sačuvaj izmene
              </button>

              <button className="cancel-btn" onClick={handleCancel}>
                Otkaži
              </button>
            </div>

            {showMessage && (
              <div className="success-message">
                ✅ Izmene su uspešno sačuvane!
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

interface EditRowProps {
  icon: string;
  children: React.ReactNode;
}

const EditRow: React.FC<EditRowProps> = ({ icon, children }) => (
  <div className="profile-row">
    <div className="profile-left">
      <i className={`bi ${icon}`}></i>
      {children}
    </div>
  </div>
);

export default EditProfile;
