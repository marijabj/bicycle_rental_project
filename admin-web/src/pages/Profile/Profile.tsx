import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { useLocation, useNavigate } from "react-router-dom";
import "./Profile.css";

interface User {
  username: string;
  imePrezime: string;
  telefon: string;
  email: string;
  uloga: string;
  password: string; 
}


const Profile = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setLoading(false);
      return;
    }

    const { username } = JSON.parse(storedUser);

    fetch(`http://localhost:4000/admin/${username}`)
      .then(res => {
        if (!res.ok) throw new Error("Korisnik nije pronađen");
        return res.json();
      })
      .then(data => {
        setUser(data);
        setLoading(false);

        if (location.state?.success) {
          setShowMessage(true);
          setTimeout(() => setShowMessage(false), 3000);

          navigate("/profil", { replace: true, state: {} });
        }
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <Layout><p>Učitavanje...</p></Layout>;
  if (!user) return <Layout><p>Korisnik nije pronađen</p></Layout>;

  return (
    <Layout>
      <div className="profile-content">
        {showMessage && (
          <div className="success-message">
            ✅ Lozinka je uspesno promenjena!
          </div>
        )}

        <div className="profile-title-card">
          <h2>MOJ PROFIL</h2>
          <div className="title-underline"></div>

          <div className="profile-card">
            <ProfileRow icon="bi-person" value={user.imePrezime} />
            <ProfileRow icon="bi-telephone" value={user.telefon} />
            <ProfileRow icon="bi-envelope" value={user.email} />

            <div className="profile-row">
              <div className="profile-left">
                <i className="bi bi-lock"></i>
                <span>{user?.password ? "*".repeat(user.password.length) : "********"}</span>
              </div>

              <button 
                className="edit-btn"
                onClick={() => navigate(`/profil/promeni-lozinku`)}
              >
                <i className="bi bi-pencil"></i>
              </button>
            </div>

            <button 
              className="edit-profile-btn"
              onClick={() => navigate(`/profil/izmeni`)}
            >
              IZMENI PODATKE
            </button>
          </div>
        </div>

      </div>
    </Layout>
  );
};

interface ProfileRowProps {
  icon: string;
  value: string;
}

const ProfileRow: React.FC<ProfileRowProps> = ({ icon, value }) => (
  <div className="profile-row">
    <div className="profile-left">
      <i className={`bi ${icon}`}></i>
      <span>{value}</span>
    </div>
  </div>
);

export default Profile;
