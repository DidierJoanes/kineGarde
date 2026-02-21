import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import { Chip } from "@mui/material";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";
import "./CalendarView.css";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  MenuItem
} from "@mui/material";


function CalendarView() {
  const [events, setEvents] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedWeekend, setSelectedWeekend] = useState(null);
  const [weekendCible, setWeekendCible] = useState(null);
  const [kineCible, setKineCible] = useState(null);
  const [kines, setKines] = useState([]);
  const [weekends, setWeekends] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadGardes = async () => {
    try {
      const response = await api.get("/api/planning");

      // 🔄 Adapter backend → FullCalendar
      const formattedEvents = response.data.map((garde) => ({
        id: garde.id,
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
      setKines(response.data);
    } catch (error) {
      console.error("Erreur chargement kinés", error);
    }
  };

  const loadWeekends = async () => {
    try {
      const response = await api.get("/api/weekends");
      setWeekends(response.data);
    } catch (error) {
      console.error("Erreur chargement weekends", error);
    }
  };

  useEffect(() => {
    loadGardes();
    loadKines();
    loadWeekends();
    const onPlanningUpdated = () => loadGardes();
    window.addEventListener('planningUpdated', onPlanningUpdated);
    return () => window.removeEventListener('planningUpdated', onPlanningUpdated);
  }, []);

  const handleEventClick = (info) => {
    const weekendId = info.event.id;
    setSelectedWeekend(weekendId);
    setOpenDialog(true);
  };

  const submitEchange = async () => {
    await api.post("api/echanges", {
      weekendId: selectedWeekend,
      weekendCibleId: weekendCible,
      kineCibleId: kineCible
    });

    setOpenDialog(false);
    setKineCible(null);
    setWeekendCible(null);
  };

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

  return (
    <div>
      <h2>Calendrier des gardes</h2>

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
            <DialogContent style={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: "300px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                  Weekend que je veux garder (cible)
                </label>
                <Select
                  fullWidth
                  value={weekendCible}
                  onChange={(e) => setWeekendCible(e.target.value)}
                >
                  {weekends.map((w) => (
                    <MenuItem key={w.id} value={w.id}>
                      {w.samedi} - {w.dimanche}
                    </MenuItem>
                  ))}
                </Select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
                  Kiné cible
                </label>
                <Select
                  fullWidth
                  value={kineCible}
                  onChange={(e) => setKineCible(e.target.value)}
                >
                  {kines.map((k) => (
                    <MenuItem key={k.id} value={k.id}>
                      {k.nom}
                    </MenuItem>
                  ))}
                </Select>
              </div>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
              <Button onClick={submitEchange} variant="contained" disabled={!weekendCible || !kineCible}>
                Envoyer
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}
    </div>
  );
}

export default CalendarView;
