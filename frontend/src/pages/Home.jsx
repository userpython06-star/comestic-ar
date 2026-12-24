import React, { useEffect, useState } from "react";
import {
  API_BASE_URL,
  generateQR,
  getAllProducts,
  resolveBackendUrl,
} from "../api/products";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrMap, setQrMap] = useState({});

  useEffect(() => {
    getAllProducts()
      .then((data) => setProducts(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerateQR = async (productId) => {
    try {
      const data = await generateQR(productId);
      setQrMap((prev) => ({ ...prev, [productId]: data.qr_code_url }));
      alert(`QR Generated! Scan to try: ${data.scans_to}`);
    } catch (err) {
      alert("Failed to generate QR code");
    }
  };

  if (loading) return <div style={styles.center}>Loading products...</div>;

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>💄 Cosmetics AR Store</h1>
      <p style={styles.subtitle}>Scan a QR code to virtually try any product</p>

      {products.length === 0 ? (
        <div style={styles.center}>
          <p>No products yet. Add products via the API.</p>
          <a href={`${API_BASE_URL}/docs`} target="_blank" rel="noreferrer"
            style={styles.link}>
            → Open API Docs to add products
          </a>
        </div>
      ) : (
        <div style={styles.grid}>
          {products.map((product) => (
            <div key={product.id} style={styles.card}>

              {/* Color preview from filter config */}
              <div style={{
                ...styles.colorPreview,
                backgroundColor: product.filter_config?.color || "#ccc"
              }} />

              <div style={styles.cardBody}>
                <h3 style={styles.productName}>{product.name}</h3>
                <p style={styles.brand}>{product.brand}</p>
                <span style={styles.badge}>{product.category}</span>
                <p style={styles.price}>
                  {product.price ? `$${product.price}` : "N/A"}
                </p>

                <div style={styles.actions}>
                  {/* Try On button */}
                  <a href={`/try/${product.id}`} style={styles.tryBtn}>
                    🎭 Try On
                  </a>

                  {/* Generate QR button */}
                  <button
                    style={styles.qrBtn}
                    onClick={() => handleGenerateQR(product.id)}
                  >
                    📱 Generate QR
                  </button>
                </div>

                {/* Show QR image if generated */}
                {(qrMap[product.id] || product.qr_code_url) && (
                  <div style={styles.qrContainer}>
                    <img
                      src={resolveBackendUrl(qrMap[product.id] || product.qr_code_url)}
                      alt="QR Code"
                      style={styles.qrImage}
                    />
                    <p style={styles.qrLabel}>Scan to Try On</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#0f0f0f",
    padding: "40px 20px",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#fff",
  },
  title: {
    textAlign: "center",
    fontSize: "2.5rem",
    background: "linear-gradient(90deg, #ff6b9d, #c44dff)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginBottom: "8px",
  },
  subtitle: {
    textAlign: "center",
    color: "#aaa",
    marginBottom: "40px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "24px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: "16px",
    overflow: "hidden",
    border: "1px solid #2a2a2a",
    transition: "transform 0.2s",
  },
  colorPreview: {
    height: "120px",
    width: "100%",
  },
  cardBody: {
    padding: "20px",
  },
  productName: {
    fontSize: "1.1rem",
    fontWeight: "700",
    marginBottom: "4px",
    color: "#fff",
  },
  brand: {
    color: "#aaa",
    fontSize: "0.85rem",
    marginBottom: "8px",
  },
  badge: {
    backgroundColor: "#2a2a2a",
    color: "#ff6b9d",
    padding: "3px 10px",
    borderRadius: "20px",
    fontSize: "0.75rem",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  price: {
    color: "#c44dff",
    fontWeight: "700",
    fontSize: "1.1rem",
    margin: "12px 0",
  },
  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },
  tryBtn: {
    flex: 1,
    textAlign: "center",
    padding: "10px",
    background: "linear-gradient(90deg, #ff6b9d, #c44dff)",
    color: "#fff",
    borderRadius: "8px",
    textDecoration: "none",
    fontWeight: "600",
    fontSize: "0.85rem",
  },
  qrBtn: {
    flex: 1,
    padding: "10px",
    backgroundColor: "#2a2a2a",
    color: "#fff",
    border: "1px solid #444",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "0.85rem",
  },
  qrContainer: {
    marginTop: "16px",
    textAlign: "center",
    padding: "12px",
    backgroundColor: "#fff",
    borderRadius: "12px",
  },
  qrImage: {
    width: "120px",
    height: "120px",
  },
  qrLabel: {
    color: "#333",
    fontSize: "0.75rem",
    marginTop: "4px",
  },
  center: {
    textAlign: "center",
    marginTop: "100px",
    color: "#aaa",
  },
  link: {
    color: "#ff6b9d",
    textDecoration: "none",
    display: "block",
    marginTop: "12px",
  },
};
