import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import { Chip, Dialog, DialogTitle, DialogContent, DialogActions, Button, Select, MenuItem, Alert } from "@mui/material";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";
import "./CalendarView.css";

function Gardes() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedWeekend, setSelectedWeekend] = useState(null);
  const [kineCible, setKineCible] = useState(null);
  const [kines, setKines] = useState([]);
  const [allGardes, setAllGardes] = useState([]);
  const [weekendCible, setWeekendCible] = useState(null);
  const [planningStatut, setPlanningStatut] = useState(null);

  const loadGardes = async () => {
    try {
      const response = await api.get("/api/planning");
      
      // 🔐 Récupérer l'ID du kiné connecté
      const kineIdConnecte = localStorage.getItem("kineid");

      // Récupérer le statut du planning (généralement le même pour tous les gardes)
      if (response.data && response.data.length > 0) {
        setPlanningStatut(response.data[0].statut);
      }

      // 🔄 Adapter backend → FullCalendar et filtrer par kiné
      const formattedEvents = response.data
        .filter(garde => 
          garde.kinesDeGarde.some(k => String(k.id) === kineIdConnecte)
        )
        .map((garde) => ({
          id: garde.weekend?.id ?? garde.id,
          title: `Garde (${garde.kinesDeGarde.length} kinés)`,
          start: garde.weekend.samedi,
          end: garde.weekend.dimanche,
          color: garde.weekend.jourFerie ? "#d32f2f" : "#1976d2",
          extendedProps: {
            kines: garde.kinesDeGarde,
            statut: garde.statut,
          },
        }));

      setEvents(formattedEvents);
      setLoading(false);
    } catch (error) {
      console.error("Erreur chargement gardes", error);
      setLoading(false);
    }
  };

  const loadKines = async () => {
    try {
      const response = await api.get("/api/kines");
      setKines(response.data || []);
    } catch (error) {
      console.error("Erreur chargement kinés", error);
    }
  };

  const loadAllGardes = async () => {
    try {
      const response = await api.get("/api/planning");
      setAllGardes(response.data || []);
    } catch (error) {
      console.error("Erreur chargement tous les gardes", error);
    }
  };

  useEffect(() => {
    loadGardes();
    loadKines();
    loadAllGardes();
    const onPlanningUpdated = () => {
      loadGardes();
      loadAllGardes();
    };
    window.addEventListener('planningUpdated', onPlanningUpdated);
    return () => window.removeEventListener('planningUpdated', onPlanningUpdated);
  }, []);

  const getStatutColor = (statut) => {
    switch (statut) {
      case "VALIDE":
        return "success";
      case "PROVISOIRE":
        return "warning";
      case "FROZEN":
        return "error";
      default:
        return "default";
    }
  };

  const getStatutLabel = (statut) => {
    switch (statut) {
      case "VALIDE":
        return "✓ Validé";
      case "PROVISOIRE":
        return "⚡ Provisoire";
      case "FROZEN":
        return "🔒 Gelé";
      default:
        return statut;
    }
  };

  const renderEventContent = (info) => {
    const kines = info.event.extendedProps.kines || [];
    const statut = info.event.extendedProps.statut;
    const kineNames = kines.map((k) => k.nom).join(", ");

    return (
      <div className="event-content" title={kineNames}>
        <div className="event-title">{info.event.title}</div>
        {statut && (
          <Chip
            label={getStatutLabel(statut)}
            size="small"
            color={getStatutColor(statut)}
            variant="outlined"
            style={{ marginTop: "4px" }}
          />
        )}
      </div>
    );
  };

  const handleEventClick = (info) => {
    if (planningStatut === "VALIDE") {
      alert("Le planning est validé. Les échanges ne peuvent plus être demandés.");
      return;
    }
    const weekendId = info.event.id;
    setSelectedWeekend(weekendId);
    setOpenDialog(true);
  };

  const submitEchange = async () => {
    try {
      const kineIdConnecte = parseInt(localStorage.getItem("kineid"));
      // Backend expects nested objects representing relations
      const payload = {
        weekend: { id: parseInt(selectedWeekend) },
        weekendCible: { id: weekendCible ? parseInt(weekendCible) : null },
        kineDemandeur: { id: kineIdConnecte },
        kineCible: { id: parseInt(kineCible) }
      };

      await api.post("/api/echanges", payload);
      setOpenDialog(false);
      setKineCible(null);
      alert("Échange proposé avec succès");
    } catch (error) {
      console.error("Erreur proposition d'échange:", error);
      alert(error.response?.data?.message || "Erreur lors de la proposition d'échange");
    }
  };

  return (
    <div>
      <h2>Mes gardes</h2>

      {planningStatut === "VALIDE" && (
        <Alert severity="warning" style={{ marginBottom: "16px" }}>
          ℹ️ Le planning est validé. Les échanges ne peuvent plus être demandés.
        </Alert>
      )}

      {loading ? (
        <Loader />
      ) : (
        <>
          <FullCalendar
            plugins={[dayGridPlugin]}
            initialView="dayGridMonth"
            events={events}
            eventContent={renderEventContent}
            eventClick={(info) => handleEventClick(info)}
            height="auto"
          />

          <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
            <DialogTitle>Proposer un échange</DialogTitle>
            <DialogContent style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 300 }}>
              <div>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Weekend cible</label>
                <Select
                  fullWidth
                  value={weekendCible || ""}
                  onChange={(e) => {
                    setWeekendCible(e.target.value);
                    setKineCible(null);
                  }}
                >
                  <MenuItem value="">-- Choisir un weekend --</MenuItem>
                  {allGardes
                    .filter(g => (g.weekend?.id ?? g.id) !== selectedWeekend)
                    .map((g) => (
                      <MenuItem key={g.weekend?.id ?? g.id} value={g.weekend?.id ?? g.id}>
                        {g.weekend?.samedi} - {g.weekend?.dimanche}
                      </MenuItem>
                    ))}
                </Select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>Kiné cible</label>
                <Select
                  fullWidth
                  value={kineCible || ""}
                  onChange={(e) => setKineCible(e.target.value)}
                  disabled={!weekendCible}
                >
                  <MenuItem value="">-- Choisir un kiné --</MenuItem>
                  {(() => {
                    const garde = allGardes.find(g => (g.weekend?.id ?? g.id) === weekendCible);
                    const options = garde?.kinesDeGarde || [];
                    const currentId = String(localStorage.getItem("kineid"));
                    return options
                      .filter(k => String(k.id) !== currentId)
                      .map(k => (
                        <MenuItem key={k.id} value={k.id}>{k.nom}</MenuItem>
                      ));
                  })()}
                </Select>
              </div>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
              <Button onClick={submitEchange} variant="contained" disabled={!kineCible || !weekendCible}>
                Envoyer
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </div>
  );
}

export default Gardes;