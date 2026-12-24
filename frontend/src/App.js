import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import TryOn from "./pages/TryOn";
import "./App.css";

function App() {
  return (
    <Router>
      <Routes>
        {/* Home page — shows all products */}
        <Route path="/" element={<Home />} />

        {/* TryOn page — opened when QR code is scanned */}
        <Route path="/try/:productId" element={<TryOn />} />
      </Routes>
    </Router>
  );
}

export default App;