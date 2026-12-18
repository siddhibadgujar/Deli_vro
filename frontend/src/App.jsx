import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Food from "./pages/Food";
import AddRestaurant from "./pages/AddRestaurant";
import RestaurantDetail from "./pages/RestaurantDetail";
import Dashboard from "./pages/Dashboard";
import Overview from "./pages/dashboard/Overview";
import Menu from "./pages/dashboard/Menu";
import Orders from "./pages/dashboard/Orders";
import Photos from "./pages/dashboard/Photos";
import Settings from "./pages/dashboard/Settings";
import CartDrawer from "./components/CartDrawer";
import UserDashboard from "./pages/UserDashboard";
import Cart from "./pages/Cart";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
//redeploy trigger
function App() {
  return (
    <BrowserRouter>
      <CartDrawer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/food" element={<Food />} />
        <Route path="/search" element={<Food />} />
        <Route path="/add-restaurant" element={<ProtectedRoute><AddRestaurant /></ProtectedRoute>} />
        <Route path="/restaurant/:id" element={<RestaurantDetail />} />
        <Route path="/user-dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="/success" element={<ProtectedRoute><Success /></ProtectedRoute>} />
        <Route path="/cancel" element={<ProtectedRoute><Cancel /></ProtectedRoute>} />

        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['restaurant']}><Dashboard /></ProtectedRoute>}>
          <Route index element={<Overview />} />
          <Route path="menu" element={<Menu />} />
          <Route path="orders" element={<Orders />} />
          <Route path="photos" element={<Photos />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;