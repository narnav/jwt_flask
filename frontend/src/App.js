import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ brand: "", model: "", year: "" });
  const [auth, setAuth] = useState({ username: "", password: "" });
  const [isLogin, setIsLogin] = useState(true);

  // --------------------
  // AUTH
  // --------------------
  const submitAuth = async (e) => {
    e.preventDefault();

    const endpoint = isLogin ? "/login" : "/register";
    const res = await fetch(API_URL + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(auth)
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Auth failed");
      return;
    }

    if (data.access_token) {
      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      loadCars(data.access_token);
    } else {
      alert("Registered! You can now login.");
      setIsLogin(true);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setCars([]);
  };

  // --------------------
  // CARS API
  // --------------------
  const loadCars = async (jwt = token) => {
    const res = await fetch(API_URL + "/cars", {
      headers: { Authorization: `Bearer ${jwt}` }
    });
    const data = await res.json();
    setCars(data);
  };

  useEffect(() => {
    if (token) loadCars();
  }, [token]);

  const createCar = async (e) => {
    e.preventDefault();

    await fetch(API_URL + "/cars", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        brand: form.brand,
        model: form.model,
        year: Number(form.year)
      })
    });

    setForm({ brand: "", model: "", year: "" });
    loadCars();
  };

  const updateCar = async (id, field, value) => {
    await fetch(`${API_URL}/cars/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ [field]: value })
    });

    loadCars();
  };

  const deleteCar = async (id) => {
    if (!window.confirm("Delete this car?")) return;

    await fetch(`${API_URL}/cars/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });

    loadCars();
  };

  // --------------------
  // UI
  // --------------------
  if (!token) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>{isLogin ? "Login" : "Register"}</h2>

        <form onSubmit={submitAuth}>
          <input
            placeholder="Username"
            value={auth.username}
            onChange={(e) => setAuth({ ...auth, username: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={auth.password}
            onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            required
          />
          <button type="submit">
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        <p>
          <button onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "Create account" : "Already have an account?"}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px" }}>
      <h2>🚗 My Cars</h2>
      <button onClick={logout}>Logout</button>

      <form onSubmit={createCar}>
        <input
          placeholder="Brand"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
          required
        />
        <input
          placeholder="Model"
          value={form.model}
          onChange={(e) => setForm({ ...form, model: e.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Year"
          value={form.year}
          onChange={(e) => setForm({ ...form, year: e.target.value })}
          required
        />
        <button>Add Car</button>
      </form>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>ID</th>
            <th>Brand</th>
            <th>Model</th>
            <th>Year</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {cars.map((car) => (
            <tr key={car.id}>
              <td>{car.id}</td>
              <td>
                <input
                  value={car.brand}
                  onChange={(e) =>
                    updateCar(car.id, "brand", e.target.value)
                  }
                />
              </td>
              <td>
                <input
                  value={car.model}
                  onChange={(e) =>
                    updateCar(car.id, "model", e.target.value)
                  }
                />
              </td>
              <td>
                <input
                  type="number"
                  value={car.year}
                  onChange={(e) =>
                    updateCar(car.id, "year", Number(e.target.value))
                  }
                />
              </td>
              <td>
                <button onClick={() => deleteCar(car.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
