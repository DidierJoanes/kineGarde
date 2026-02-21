import { useState } from "react";
import {
  Box,
  Button,
  TextField,
  Card,
  CardContent,
  Typography,
  Alert
} from "@mui/material";
import api from "../../api/axiosConfig";

// Génère le mot de passe automatique selon le format demandé: secretId{identifiant}
function generatePassword(id) {
  return `secretId${id}`;
}

export default function CreateKine() {
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    identifiant: ""
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Basic validation
    if (!form.nom || !form.prenom || !form.identifiant || !form.email) {
      setError("Veuillez renseigner le nom, prénom, identifiant et email.");
      return;
    }

    const password = generatePassword(form.identifiant);

    const payload = {
      nom: form.nom,
      prenom: form.prenom,
      email: form.email,
      telephone: form.telephone || null,
      identifiant: form.identifiant,
      motDePasse: password
    };

    try {
      setLoading(true);
      // Appel backend pour créer le kiné
      await api.post("/api/kines", payload);
      setSuccess("Kiné créé avec succès. Mot de passe généré : " + password);
      setForm({ nom: "", prenom: "", email: "", telephone: "", identifiant: "" });
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || "Erreur lors de la création du kiné.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ width: "100%", mx: "auto", p: 2 }}>
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 2 }}>
            Créer un nouveau kiné
          </Typography>

          {success && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
              {success}
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: "grid", gap: 2 }}>
            <TextField
              label="Nom"
              name="nom"
              value={form.nom}
              onChange={handleChange}
              required
            />

            <TextField
              label="Prénom"
              name="prenom"
              value={form.prenom}
              onChange={handleChange}
              required
            />

            <TextField
              label="Identifiant (utilisé pour mot de passe)"
              name="identifiant"
              value={form.identifiant}
              onChange={handleChange}
              helperText="Ex: jdupont"
              required
            />

            <TextField
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <TextField
              label="Téléphone"
              name="telephone"
              value={form.telephone}
              onChange={handleChange}
            />

            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
