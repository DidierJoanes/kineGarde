import { Drawer, List, ListItem, ListItemText } from "@mui/material";
import { useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  return (
    <Drawer variant="permanent">
      <List sx={{ width: 220 }}>
        {role === "KINE" && (
          <>
            <ListItem button onClick={() => navigate("/kine/calendar")}>
              <ListItemText primary="Calendrier" />
            </ListItem>
            <ListItem button onClick={() => navigate("/kine/desiderata")}>
              <ListItemText primary="Mes désidératas" />
            </ListItem>
            <ListItem button onClick={() => navigate("/kine/gardes")}>
              <ListItemText primary="Mes gardes" />
            </ListItem>
          </>
        )}

        {role === "COORDINATEUR" && (
          <>
            <ListItem button onClick={() => navigate("/admin/dashboard")}>
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem button onClick={() => navigate("/admin/planning")}>
              <ListItemText primary="Gestion planning" />
            </ListItem>
            <ListItem button onClick={() => navigate("/admin/calendar")}>
              <ListItemText primary="Calendrier" />
            </ListItem>
            <ListItem button onClick={() => navigate("/admin/addkine")}>
              <ListItemText primary="Ajouter Kiné" />
            </ListItem>
            <ListItem button onClick={() => navigate("/admin/gardes")}>
              <ListItemText primary="Mes Gardes" />
            </ListItem>
            <ListItem button onClick={() => navigate("/admin/desideratas")}>
              <ListItemText primary="Mes Désidératas" />
            </ListItem>
          </>
        )}
      </List>
    </Drawer>
  );
}

export default Sidebar;
