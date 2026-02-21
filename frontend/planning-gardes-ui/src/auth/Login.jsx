import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { TextField, Button, Paper, Typography } from "@mui/material";
import api from "../api/axiosConfig";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      /**
       * 🔽 Hypothèse backend (standard)
       * response.data = {
       *   token: "jwt-token",
       *   role: "KINE" | "COORDINATEUR"
       * }
       */
      const { token, role, id } = response.data;

      // Stockage du token et du rôle
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("kineid", id);
      // 🔀 Redirection selon le rôle
      if (role === "KINE") {
        navigate("/kine/calendar");
      } else if (role === "COORDINATEUR") {
        navigate("/admin/dashboard");
      } else {
        setError("Rôle utilisateur inconnu");
      }

    } catch (err) {
      setError("Email ou mot de passe incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <Paper elevation={4} style={styles.paper}>
        <Typography variant="h5" align="center" gutterBottom>
          Connexion
        </Typography>

        <form onSubmit={handleSubmit} style={styles.form}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />

          <TextField
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
          />

          {error && <Typography color="error">{error}</Typography>}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </Button>
        </form>
      </Paper>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f6f8",
  },
  paper: {
    padding: "32px",
    width: "360px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
};

export default Login;
