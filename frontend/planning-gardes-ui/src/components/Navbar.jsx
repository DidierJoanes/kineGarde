import { AppBar, Toolbar, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Planning des Gardes
        </Typography>

        <Typography sx={{ marginRight: 2 }}>
          {role === "KINE" ? "Kiné" : "Coordinateur"}
        </Typography>

        <Button color="inherit" onClick={logout}>
          Déconnexion
        </Button>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
