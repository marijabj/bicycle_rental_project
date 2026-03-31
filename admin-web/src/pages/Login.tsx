import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); 

    try {
      const response = await fetch("http://localhost:4000/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          korIme: username,
          lozinka: password
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.poruka || "Greška pri prijavljivanju");
        return;
      }

      const data = await response.json();
      localStorage.setItem("user", JSON.stringify(data));

      if (data.uloga === "ADMIN") {
        localStorage.setItem("isAdminLoggedIn", "true");
        navigate("/dashboard");
      } else {
        navigate("/user-dashboard");
      }

    } catch (err) {
      console.error(err);
      setError("Greška pri konekciji sa serverom");
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-overlay"></div>

      <div className="login-card card shadow-sm">
        <div className="card-body p-4">
          <h4 className="text-center mb-4 login-title">PRIJAVA</h4>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small">Korisničko ime</label>
              <input
                type="text"
                className="form-control form-control-lg"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label small">Lozinka</label>
              <input
                type="password"
                className="form-control form-control-lg"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <div className="alert alert-danger py-2 text-center">{error}</div>}

            <button className="btn btn-custom btn-lg w-100">PRIJAVI SE</button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
