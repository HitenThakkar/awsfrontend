import React, { useEffect, useState } from "react";
import { apiRequest } from "./api";

const App = () => {
  const [view, setView] = useState(() => localStorage.getItem("token") ? "dashboard" : "auth");
  const [authMode, setAuthMode] = useState("login");
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [] });
  const [orders, setOrders] = useState([]);
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", password: "" });
  const [activeTab, setActiveTab] = useState("products");
  const [loading, setLoading] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchProducts = async () => {
    try {
      const data = await apiRequest("/products");
      setProducts(data.items || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load products");
    }
  };

  const fetchCart = async () => {
    if (!token) return;
    try {
      const data = await apiRequest("/cart", "GET", null, token);
      setCart(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load cart");
    }
  };

  const fetchOrders = async () => {
    if (!token) return;
    try {
      const data = await apiRequest("/orders", "GET", null, token);
      setOrders(data.items || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load orders");
    }
  };

  const addToCart = async (productId) => {
    if (!token) {
      setView("auth");
      setAuthMode("login");
      return;
    }
    setGlobalLoading(true);
    setError("");
    try {
      await apiRequest("/cart", "POST", { productId, quantity: 1 }, token);
      setMessage("Item added to cart");
      fetchCart();
      setActiveTab("cart");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setGlobalLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    setGlobalLoading(true);
    setError("");
    try {
      await apiRequest("/cart/remove", "POST", { productId }, token);
      setMessage("Item removed from cart");
      fetchCart();
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setGlobalLoading(false);
    }
  };

  const placeOrder = async () => {
    if (!cart.items || cart.items.length === 0) return;
    const totalAmount = cart.items.reduce((sum, item) => sum + (item.quantity || 0) * 100, 0);
    setGlobalLoading(true);
    setError("");
    try {
      await apiRequest("/orders", "POST", { totalAmount }, token);
      setMessage("Order placed successfully");
      await fetchCart();
      await fetchOrders();
      setActiveTab("orders");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setGlobalLoading(false);
    }
  };

  const logout = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setView("auth");
    setAuthMode("login");
    setCart({ items: [] });
    setOrders([]);
    setMessage("Logged out successfully");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); setMessage(""); setLoading(true);
    try {
      const data = await apiRequest("/auth/login", "POST", loginForm);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setView("dashboard");
      setActiveTab("products");
      setMessage("Login successful");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(""); setMessage(""); setLoading(true);
    try {
      await apiRequest("/auth/register", "POST", registerForm);
      setLoginForm({ email: registerForm.email, password: registerForm.password });
      setAuthMode("login");
      setMessage("Registration successful. Please log in.");
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);
  useEffect(() => { if (token) { fetchCart(); fetchOrders(); } }, [token]);

  const renderAuth = () => (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="app-title">Cloud E-commerce</h1>
        <p className="app-subtitle">Simple cloud-native demo store</p>
        <div className="auth-toggle">
          <button className={authMode === "login" ? "btn-primary" : "btn-secondary"} onClick={() => setAuthMode("login")}>Login</button>
          <button className={authMode === "register" ? "btn-primary" : "btn-secondary"} onClick={() => setAuthMode("register")}>Register</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {authMode === "login" ? (
          <form className="form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
            </div>
            <button className="btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        ) : (
          <form className="form" onSubmit={handleRegister}>
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} required />
            </div>
            <button className="btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </form>
        )}
      </div>
      <footer className="footer">
        <span>Cloud E-commerce · Built on AWS Lambda, API Gateway & DynamoDB</span>
      </footer>
    </div>
  );

  const renderProducts = () => (
    <div>
      <h2 className="section-title">Products</h2>
      {products.length === 0 ? (
        <p className="muted-text">No products yet. Add some via backend (POST /products).</p>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <div key={p.productId} className="card">
              <h3>{p.name}</h3>
              <p className="price">₹{p.price}</p>
              {p.description && <p className="muted-text">{p.description}</p>}
              <button className="btn-primary btn-small" onClick={() => addToCart(p.productId)}>Add to Cart</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCart = () => (
    <div>
      <h2 className="section-title">Cart</h2>
      {!cart.items || cart.items.length === 0 ? (
        <p className="muted-text">Your cart is empty.</p>
      ) : (
        <>
          <table className="table">
            <thead>
              <tr><th>Product ID</th><th>Qty</th><th></th></tr>
            </thead>
            <tbody>
              {cart.items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.productId}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <button className="btn-secondary btn-small" onClick={() => removeFromCart(item.productId)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn-primary" onClick={placeOrder} disabled={globalLoading}>
            {globalLoading ? "Placing order..." : "Place Order"}
          </button>
        </>
      )}
    </div>
  );

  const renderOrders = () => (
    <div>
      <h2 className="section-title">Orders</h2>
      {!orders || orders.length === 0 ? (
        <p className="muted-text">No orders found yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Order ID</th><th>Total Amount</th><th>Created At</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.orderId}>
                <td>{o.orderId}</td>
                <td>₹{o.totalAmount}</td>
                <td>{o.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderDashboard = () => (
    <div className="page">
      <header className="navbar">
        <div className="navbar-left">
          <span className="logo">Cloud E-commerce</span>
          <nav className="nav-links">
            <button className={activeTab === "products" ? "nav-link active" : "nav-link"} onClick={() => setActiveTab("products")}>Products</button>
            <button className={activeTab === "cart" ? "nav-link active" : "nav-link"} onClick={() => setActiveTab("cart")}>Cart</button>
            <button className={activeTab === "orders" ? "nav-link active" : "nav-link"} onClick={() => setActiveTab("orders")}>Orders</button>
          </nav>
        </div>
        <div className="navbar-right">
          {user && <span className="user-chip">Hi, {user.name}</span>}
          <button className="btn-secondary btn-small" onClick={logout}>Logout</button>
        </div>
      </header>
      <main className="content">
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {globalLoading && <div className="muted-text" style={{ marginBottom: "0.5rem" }}>Processing request...</div>}
        {activeTab === "products" && renderProducts()}
        {activeTab === "cart" && renderCart()}
        {activeTab === "orders" && renderOrders()}
      </main>
      <footer className="footer">
        <span>Cloud E-commerce · AWS Lambda · API Gateway · DynamoDB · S3 · CloudWatch</span>
      </footer>
    </div>
  );

  return view === "auth" ? renderAuth() : renderDashboard();
};

export default App;
