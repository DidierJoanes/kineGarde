import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  Paper,
  Button,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";

function DesiderataPage() {
  const [selection, setSelection] = useState(null);
  const [disponibilite, setDisponibilite] = useState("");
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const kineId = localStorage.getItem("kineid");

  // 🎨 Couleurs par disponibilité
  const getColor = (dispo) => {
    switch (dispo) {
      case "DISPONIBLE":
        return "#81c784"; // vert
      case "DIFFICILEMENT_DISPONIBLE":
        return "#ffb74d"; // orange
      case "INDISPONIBLE":
        return "#e57373"; // rouge
      default:
        return "#90a4ae";
    }
  };

  // 🔄 Charger les désidératas existants
  const loadDesideratas = async () => {
    try {
      const response = await api.get(`/api/desideratas/kine/${kineId}`);

      const formattedEvents = response.data.map((d) => ({
        id: d.id,
        start: d.dateDebut,
        end: d.dateFin,
        display: "background",
        backgroundColor: getColor(d.disponibilite),
      }));

      setEvents(formattedEvents);
      setLoading(false);
    } catch (error) {
      console.error("Erreur chargement désidératas", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDesideratas();
  }, [kineId]);

  // 📅 Sélection d’une période
  const handleDateSelect = (info) => {
    setSelection({
      dateDebut: info.startStr,
      dateFin: info.endStr,
    });
  };

  // 💾 Enregistrement
  const saveDesiderata = async () => {
    if (!selection || !disponibilite) {
      setMessage("❌ Sélectionnez une période et une disponibilité");
      return;
    }

    try {
      await api.post("/api/desideratas", {
        kine: { id: parseInt(kineId) },
        dateDebut: selection.dateDebut,
        dateFin: selection.dateFin,
        disponibilite: disponibilite,
      });

      setMessage("✅ Désidérata enregistré");
      setSelection(null);
      setDisponibilite("");
      loadDesideratas(); // 🔁 rafraîchir le calendrier
    } catch (error) {
      setMessage("❌ Erreur lors de l'enregistrement");
      console.error("Erreur:", error);
    }
  };

  return (
    <Paper style={styles.paper}>
      <Typography variant="h5" gutterBottom>
        Mes désidératas
      </Typography>

      {loading ? (
        <Loader />
      ) : (
        <>
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            selectable
            select={handleDateSelect}
            events={events}
            height="auto"
          />

          {selection && (
            <div style={styles.form}>
              <Typography>
                Période sélectionnée : <br />
                <strong>{selection.dateDebut}</strong> →{" "}
                <strong>{selection.dateFin}</strong>
              </Typography>

              <FormControl fullWidth>
                <InputLabel>Disponibilité</InputLabel>
                <Select
                  value={disponibilite}
                  label="Disponibilité"
                  onChange={(e) => setDisponibilite(e.target.value)}
                >
                  <MenuItem value="DISPONIBLE">Disponible</MenuItem>
                  <MenuItem value="DIFFICILEMENT_DISPONIBLE">Difficile</MenuItem>
                  <MenuItem value="INDISPONIBLE">Indisponible</MenuItem>
                </Select>
              </FormControl>

              <Button variant="contained" onClick={saveDesiderata}>
                Enregistrer
              </Button>
            </div>
          )}

          {message && <Typography>{message}</Typography>}
        </>
      )}
    </Paper>
  );
}

const styles = {
  paper: {
    padding: "24px",
  },
  form: {
    marginTop: "20px",
    maxWidth: "400px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
};

export default DesiderataPage;
