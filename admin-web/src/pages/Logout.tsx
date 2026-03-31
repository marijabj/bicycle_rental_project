import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const logout = async () => {
      try {
        await fetch("http://localhost:4000/admin/logout", {
          method: "POST"
        });
      } catch (err) {
        console.error("Logout backend error:", err);
      }

      localStorage.removeItem("user");
      localStorage.removeItem("isAdminLoggedIn");

      navigate("/");
    };

    logout();
  }, []);

  return <div>Odjavljujem vas...</div>;
};

export default Logout;
