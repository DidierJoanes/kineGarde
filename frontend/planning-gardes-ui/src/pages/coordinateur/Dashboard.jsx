import { useEffect, useState } from "react";
import api from "../../api/axiosConfig";
import Loader from "../../components/Loader";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  LinearProgress,
  useTheme
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from "recharts";
import {
  EventNote,
  SwapHoriz,
  GroupWork,
  TrendingUp
} from "@mui/icons-material";

function Dashboard() {
  const [data, setData] = useState(null);
  const theme = useTheme();

  const loadStats = async () => {
    try {
      const response = await api.get("/api/statistiques");
      console.log("Réponse statistiques:", response.data);
      setData(response.data);
    } catch (error) {
      console.error("Erreur chargement statistiques:", error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (!data) return <Loader />;

  const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];
  const acceptanceRate = data.echanges.acceptes + data.echanges.refuses > 0
    ? Math.round((data.echanges.acceptes / (data.echanges.acceptes + data.echanges.refuses)) * 100)
    : 0;

  const StatCard = ({ icon: Icon, title, value, subtitle, gradient }) => (
    <Card
      sx={{
        height: "100%",
        background: gradient,
        color: "white",
        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        borderRadius: "12px",
        border: "none",
        overflow: "hidden",
        position: "relative",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          right: 0,
          width: "100px",
          height: "100px",
          background: "rgba(255,255,255,0.1)",
          borderRadius: "50%",
          transform: "translate(30%, -30%)",
        }
      }}
    >
      <CardContent sx={{ position: "relative", zIndex: 1 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
          <Box>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Icon sx={{ fontSize: 40, opacity: 0.8 }} />
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 0.5 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: "#ffffff" }}>
          Vue d'ensemble des gardes et échanges
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={EventNote}
            title="Total Gardes"
            value={data.totalGardes}
            subtitle="Gardes planifiées"
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={SwapHoriz}
            title="Échanges Acceptés"
            value={data.echanges.acceptes}
            subtitle={`Taux: ${acceptanceRate}%`}
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={GroupWork}
            title="Échanges Refusés"
            value={data.echanges.refuses}
            subtitle="Non acceptés"
            gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={TrendingUp}
            title="Taux Acceptation"
            value={`${acceptanceRate}%`}
            subtitle="De tous les échanges"
            gradient="linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
          />
        </Grid>
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={2} direction="column">
        {/* Gardes par Kiné */}
        <Grid item xs={12}>
          <Card
            sx={{
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              borderRadius: "12px",
              border: "1px solid rgba(0,0,0,0.05)"
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Gardes par Kiné
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.gardesParKine} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                  <XAxis 
                    dataKey="nom" 
                    angle={-45} 
                    textAnchor="end" 
                    height={100}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "rgba(255,255,255,0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px"
                    }}
                  />
                  <Bar 
                    dataKey="total" 
                    fill="#6366f1" 
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Répartition Mensuelle */}
        <Grid item xs={12}>
          <Card
            sx={{
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              borderRadius: "12px",
              border: "1px solid rgba(0,0,0,0.05)"
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Répartition Mensuelle
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.repartitionMensuelle} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                  <XAxis dataKey="mois" />
                  <YAxis />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "rgba(255,255,255,0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px"
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#f59e0b" 
                    strokeWidth={3}
                    dot={{ fill: "#f59e0b", r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Statut des Échanges */}
        <Grid item xs={12}>
          <Card
            sx={{
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              borderRadius: "12px",
              border: "1px solid rgba(0,0,0,0.05)"
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Statut des Échanges
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Acceptés", value: data.echanges.acceptes },
                      { name: "Refusés", value: data.echanges.refuses }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: "rgba(255,255,255,0.95)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ display: "flex", gap: 3, justifyContent: "center", mt: 2 }}>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 0.5 }}>
                    Acceptés
                  </Typography>
                  <Typography variant="h6" sx={{ color: "#10b981", fontWeight: 600 }}>
                    {data.echanges.acceptes}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", mb: 0.5 }}>
                    Refusés
                  </Typography>
                  <Typography variant="h6" sx={{ color: "#ef4444", fontWeight: 600 }}>
                    {data.echanges.refuses}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Synthèse Rapide */}
        <Grid item xs={12}>
          <Card
            sx={{
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              borderRadius: "12px",
              border: "1px solid rgba(0,0,0,0.05)",
              background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Synthèse Rapide
              </Typography>
              
              <Box sx={{ mb: 2.5 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    Couverture des Gardes
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#667eea" }}>
                    {Math.round((data.totalGardes / Math.max(data.totalGardes, 1)) * 100)}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={100}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#e5e7eb",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 4,
                      background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)"
                    }
                  }}
                />
              </Box>

              <Box sx={{ mb: 2.5 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    Taux d'Échanges Réussis
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#f5576c" }}>
                    {acceptanceRate}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={acceptanceRate}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#e5e7eb",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 4,
                      background: "linear-gradient(90deg, #f093fb 0%, #f5576c 100%)"
                    }
                  }}
                />
              </Box>

              <Box>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    Charge Moyenne par Kiné
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#f59e0b" }}>
                    {data.gardesParKine.length > 0 
                      ? Math.round(data.totalGardes / data.gardesParKine.length) 
                      : 0} gardes
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={data.gardesParKine.length > 0 
                    ? Math.round((Math.round(data.totalGardes / data.gardesParKine.length) / Math.max(...data.gardesParKine.map(k => k.total))) * 100)
                    : 0}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: "#e5e7eb",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 4,
                      background: "linear-gradient(90deg, #a8edea 0%, #fed6e3 100%)"
                    }
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
