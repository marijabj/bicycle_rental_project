import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile/Profile";
import Bikes from "./pages/Bikes/Bikes";
import Rentals from "./pages/Rentals/Rentals";
import Problems from "./pages/Problems/Problems";
import AddBike from "./pages/Bikes/AddBike";
import EditBike from "./pages/Bikes/EditBike";
import ChangePassword from "./pages/Profile/ChangePassword";
import EditProfile from "./pages/Profile/EditProfile";
import Logout from "./pages/Logout";
import "./App.css";
import Parkings from "./pages/Parking/Parkings";
import EditParking from "./pages/Parking/EditParking";
import AddParking from "./pages/Parking/AddParking";

function App() {
  return (
    <div className="app-bg">
      <div className="bg-overlay">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/bicikli" element={<Bikes />} />
            <Route path="/iznajmljivanja" element={<Rentals />} />
            <Route path="/problemi" element={<Problems />} />
            <Route path="/dodaj-bicikl" element={<AddBike />} />
            <Route path="/izmeni-bicikl/:id" element={<EditBike />} />
            <Route path="/profil/izmeni" element={<EditProfile />} />
            <Route path="/profil/promeni-lozinku" element={<ChangePassword />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/parkinzi" element={<Parkings />} />
            <Route path="/izmeni-parking/:id" element={<EditParking />} />
            <Route path="/dodaj-parking" element={<AddParking />} />
          </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
}

export default App;
