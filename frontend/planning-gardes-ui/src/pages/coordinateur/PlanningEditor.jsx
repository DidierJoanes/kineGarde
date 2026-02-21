import { useEffect, useState } from "react";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  TextField,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Tab,
  Tabs,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  IconButton,
  Tooltip
} from "@mui/material";
import {
  CheckCircle,
  Cancel,
  Edit,
  Delete,
  Download,
  Refresh,
  Add,
  Info,
  SwapHoriz,
  CheckBox,
  Visibility,
  Settings,
  Height
} from "@mui/icons-material";

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function PlanningEditor() {
  const [tabValue, setTabValue] = useState(0);
  const [echanges, setEchanges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [planningExists, setPlanningExists] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Charger les échanges
  const loadEchanges = async () => {
    setLoading(true);
    try {
      const response = await api.get("/api/echanges");
      setEchanges(response.data || []);
      setErrorMessage("");
    } catch (error) {
      console.error("Erreur chargement échanges:", error);
      setErrorMessage("Erreur lors du chargement des échanges");
    } finally {
      setLoading(false);
    }
  };

  // Charger l'existence du planning
  const checkPlanningExists = async () => {
    try {
      const annee = new Date().getFullYear();
      const response = await api.get(`/api/planning/${annee}/exists`);
      setPlanningExists(response.data);
    } catch (error) {
      console.error("Erreur vérification planning:", error);
      setPlanningExists(false);
    }
  };

  useEffect(() => {
    loadEchanges();
    checkPlanningExists();
  }, []);
  // Générer le planning
  const handleGeneratePlanning = async () => {
    const annee = new Date().getFullYear();
    setLoading(true);
    try {
      await api.post(`/api/planning/generer/${annee}`);
      setSuccessMessage("Planning généré avec succès");
      setPlanningExists(true);
    } catch (error) {
      console.error("Erreur génération planning:", error);
      setErrorMessage("Erreur lors de la génération du planning");
    } finally {
      setLoading(false);
    }
  };

  // Supprimer et régénérer le planning
  const handleRegeneratePlanning = async () => {
    const annee = new Date().getFullYear();
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer le planning actuel et en générer un nouveau ?")) {
      return;
    }
    
    setLoading(true);
    try {
      await api.delete(`/api/planning/${annee}`);
      await api.post(`/api/planning/generer/${annee}`);
      setSuccessMessage("Planning régénéré avec succès");
      setPlanningExists(true);
    } catch (error) {
      console.error("Erreur régénération planning:", error);
      setErrorMessage("Erreur lors de la régénération du planning");
    } finally {
      setLoading(false);
    }
  };

  // Valider le planning
  const handleValidatePlanning = async () => {
    try {
      await api.put(`/api/planning/valider`);
      setSuccessMessage("Planning validé avec succès");
    } catch (error) {
      console.error("Erreur validation planning:", error);
      setErrorMessage("Erreur lors de la validation du planning");
    }
  };

  // Traiter un échange
  const handleExchangeAction = async (exchangeId, action) => {
    try {
      const statut = action === "accept" ? "ACCEPTEE" : "REFUSEE";
      await api.patch(`/api/echanges/${exchangeId}/statut`, null, { params: { statut } });
      setSuccessMessage(`Échange ${action === "accept" ? "accepté" : "refusé"} avec succès`);
      loadEchanges();
      // Notify other parts of the app that planning changed so they can reload
      try {
        await api.get('/api/planning');
      } catch (e) {
        // ignore
      }
      window.dispatchEvent(new Event('planningUpdated'));
    } catch (error) {
      console.error(`Erreur ${action} échange:`, error);
      setErrorMessage(`Erreur lors du ${action} de l'échange`);
    }
  };

  const getExchangeStatusChip = (status) => {
    const statusConfig = {
      EN_ATTENTE: { label: "En attente", color: "warning" },
      ACCEPTEE: { label: "Accepté", color: "success" },
      REFUSEE: { label: "Refusé", color: "error" }
    };
    const config = statusConfig[status] || statusConfig.EN_ATTENTE;
    return <Chip label={config.label} color={config.color} variant="outlined" />;
  };

  if (loading) return <Loader />;

  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        p: { xs: 2, md: 3 },
        overflow: "auto"
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
          Gestion du Planning
        </Typography>
      </Box>

      {/* Messages */}
      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage("")}>
          {successMessage}
        </Alert>
      )}
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setErrorMessage("")}>
          {errorMessage}
        </Alert>
      )}

      {/* Tabs */}
      <Card sx={{ boxShadow: "0 4px 16px rgba(0,0,0,0.08)", borderRadius: "12px", flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: "1px solid #e5e7eb",
            "& .MuiTab-root": {
              textTransform: "none",
              fontSize: "1rem",
              fontWeight: 500
            },
            "& .Mui-selected": {
              color: "#667eea"
            }
          }}
        >
          <Tab label="Planning" icon={<CheckBox />} iconPosition="start" />
          <Tab label="Échanges" icon={<SwapHoriz />} iconPosition="start" />
        </Tabs>
        {/* TAB 1: Plannings */}
        <TabPanel value={tabValue} index={0}>
          <Box sx={{ p: 3, width: "100%", height: "100%", overflow: "auto" }}>
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", mb: 3, gap: 2 }}>
                {!planningExists ? (
                  <button
                    onClick={handleGeneratePlanning}
                    style={{
                      background: "#667eea",
                      color: "white",
                      border: "none",
                      padding: "10px 20px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "14px"
                    }}
                    disabled={loading}
                  >
                    Générer le Planning
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleRegeneratePlanning}
                      style={{
                        background: "#f59e0b",
                        color: "white",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "14px"
                      }}
                      disabled={loading}
                    >
                      Régénérer le Planning
                    </button>
                    <button
                      onClick={handleValidatePlanning}
                      style={{
                        background: "#05521e",
                        color: "white",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: "14px"
                      }}
                      disabled={loading}
                    >
                      Valider le Planning
                    </button>
                  </>
                )}
            </Box>
            </Box>
        </TabPanel>
        {/* TAB 2: Échanges */}
        <TabPanel value={tabValue} index={1}>
          <Box sx={{ p: 3, width: "100%", height: "100%", overflow: "auto" }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              Gestion des Échanges de Gardes
            </Typography>

            {echanges.length === 0 ? (
              <Alert severity="info" icon={<Info />}>
                Aucun échange de garde en attente.
              </Alert>
            ) : (
              <Grid container spacing={3} sx={{ width: "100%" }}>
                {echanges.map((echange) => (
                  <Grid item xs={12} key={echange.id}>
                    <Card
                      sx={{
                        borderLeft: "4px solid #667eea",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
                      }}
                    >
                      <CardContent>
                        <Grid container spacing={2} alignItems="center">
                          <Grid item xs={12} md={8}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                {echange.kineDemandeur?.nom || "Kiné inconnu"}
                              </Typography>
                              <SwapHoriz sx={{ color: "#667eea" }} />
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                {echange.kineCible?.nom || "Kiné inconnu"}
                              </Typography>
                            </Box>
                            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                              Échange du weekend: <strong>{echange.weekend?.samedi || echange.dateCreation}</strong>
                            </Typography>
                            <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                              Contre le weekend: <strong>{echange.weekendCible?.samedi || "Non spécifié"}</strong>
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={4} sx={{ textAlign: { xs: "left", md: "right" } }}>
                            <Box sx={{ mb: 2 }}>
                              {getExchangeStatusChip(echange.statut)}
                            </Box>
                            {echange.statut === "EN_ATTENTE" && (
                              <Box sx={{ display: "flex", gap: 1, justifyContent: { xs: "flex-start", md: "flex-end" } }}>
                                <Button
                                  variant="contained"
                                  size="small"
                                  startIcon={<CheckCircle />}
                                  onClick={() => handleExchangeAction(echange.id, "accept")}
                                  sx={{
                                    background: "#10b981",
                                    textTransform: "none",
                                    fontWeight: 600
                                  }}
                                >
                                  Accepter
                                </Button>
                                <Button
                                  variant="outlined"
                                  size="small"
                                  startIcon={<Cancel />}
                                  onClick={() => handleExchangeAction(echange.id, "reject")}
                                  sx={{
                                    borderColor: "#ef4444",
                                    color: "#ef4444",
                                    textTransform: "none",
                                    fontWeight: 600
                                  }}
                                >
                                  Refuser
                                </Button>
                              </Box>
                            )}
                          </Grid>
                        </Grid>
                        {echange.motif && (
                          <>
                            <Divider sx={{ my: 2 }} />
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                              <strong>Motif:</strong> {echange.motif}
                            </Typography>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </TabPanel>
      </Card>
    </Box>
  );
}

export default PlanningEditor;
