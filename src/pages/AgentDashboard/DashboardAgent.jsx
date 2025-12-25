
import React, { useState, useEffect } from "react";
import "../../styles/dashboardagent.css";
import SidebarAgent from "../../components/SidebarAgent";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

// ---------- Chart Center Text ----------
const centerTextPlugin = (value) => ({
  id: "centerText",
  beforeDraw: (chart) => {
    const {
      ctx,
      chartArea: { width, height },
    } = chart;
    ctx.save();
    ctx.font = "bold 34px Inter, sans-serif";
    ctx.fillStyle = "#111827";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(value, width / 2, height / 2 + chart.chartArea.top / 2);
  },
});

export default function DashboardAgent() {
  const BASE_URL = import.meta.env.VITE_API_URL || "https://api.texef.com/api";
  const token = localStorage.getItem("agent_token");

  const [agent, setAgent] = useState({ name: "", status: "offline" });
  const [notifCount, setNotifCount] = useState(0);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) window.location.href = "/login";
  }, [token]);

  useEffect(() => {
    const fetchAgent = async () => {
      const res = await fetch(`${BASE_URL}/agents/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAgent({
        name: data.agent_name || "Agent",
        status: data.is_online ? "online" : "offline",
      });
    };
    fetchAgent();
  }, [BASE_URL, token]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const res = await fetch(`${BASE_URL}/agent/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotifCount(Array.isArray(data) ? data.length : 0);
    };
    fetchNotifications();
  }, [BASE_URL, token]);

  useEffect(() => {
    const fetchOverview = async () => {
      const res = await fetch(`${BASE_URL}/agents/dashboard/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setOverview(data);
      setLoading(false);
    };
    fetchOverview();
  }, [BASE_URL, token]);

  if (loading) return <p className="loading-text">Loading dashboard...</p>;
  if (!overview) return <p className="error-text">Unable to load dashboard</p>;

  // ✅ FIXED METRICS
  const activeConversations = overview.my_active_conversations || 0;
  const closedConversations = overview.my_closed_conversations || 0;
  const unattendedEscalations =
    overview.unattended_escalated_conversations || 0;

  const totalValue =
    activeConversations +
    closedConversations +
    unattendedEscalations;

  // ---------- Chart Config ----------
  const chartData = {
    labels: [
      "Active Conversations",
      "Closed Conversations",
      "Unattended Escalations",
    ],
    datasets: [
      {
        data: [
          activeConversations,
          closedConversations,
          unattendedEscalations,
        ],
        backgroundColor: ["#10b981", "#6b7280", "#ef4444"],
        borderWidth: 0,
        cutout: "75%",
      },
    ],
  };

  const chartOptions = {
    plugins: {
      legend: { display: false },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  return (
    <div className="agent-dashboard">
      <SidebarAgent />

      <main className="main-content">
        <header className="header">
          <div>
            <h1>Welcome Back, {agent.name}!</h1>
            <p>Here’s what’s happening with your support today</p>
          </div>

          <div className="profile">
            <div className="profile-img-wrapper">
              <div className={`profile-circle ${agent.status}`}></div>
              <span className={`status-dot ${agent.status}`}></span>
              {notifCount > 0 && (
                <span className="notif-badge">{notifCount}</span>
              )}
            </div>
          </div>
        </header>

        {/* ---------- STAT CARDS ---------- */}
        <div className="stats-row">
          <div className="stat-card">
            <h2>{overview.my_total_conversations}</h2>
            <p>Total Conversations</p>
          </div>
          <div className="stat-card">
            <h2>{activeConversations}</h2>
            <p>Active Conversations</p>
          </div>
          <div className="stat-card">
            <h2>{closedConversations}</h2>
            <p>Closed Conversations</p>
          </div>
          <div className="stat-card">
            <h2>{unattendedEscalations}</h2>
            <p>Unattended Escalations</p>
          </div>
        </div>

        {/* ---------- CHART ---------- */}
        <div className="chart-card">
          <h3>Conversation Overview</h3>

          <div className="chart-overview">
            <div className="doughnut-container">
              <Doughnut
                data={chartData}
                options={chartOptions}
                plugins={[centerTextPlugin(totalValue)]}
              />
            </div>

            <div className="chart-legend">
              <div className="legend-item">
                <span className="dot" style={{ background: "#10b981" }}></span>
                <p>Active</p>
              </div>
              <div className="legend-item">
                <span className="dot" style={{ background: "#6b7280" }}></span>
                <p>Closed</p>
              </div>
              <div className="legend-item">
                <span className="dot" style={{ background: "#ef4444" }}></span>
                <p>Escalations</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

