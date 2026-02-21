import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import { Chip } from "@mui/material";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";
import "./CalendarView.css";


function CalendarView() {
  const [events, setEvents] = useState([]);
  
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

  useEffect(() => {
    loadGardes();
  }, []);

  const handleEventClick = (info) => {
    // On calendar view we only show details; proposals handled in Mes gardes
    console.log("Event clicked:", info.event.id);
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
        </>
      )}
    </div>
  );
}

export default CalendarView;
