
import React, { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import TargetChart from "../../components/TargetChart";
import TicketTable from "../../components/TicketTable";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const BASE_URL = import.meta.env.VITE_API_URL || "https://api.texef.com/api";
  const TOKEN = localStorage.getItem("auth_token");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/tenants/dashboard/overview`, {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error(`API error ${res.status}`);
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error("❌ Dashboard fetch failed:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <p className="loading-text">Loading dashboard...</p>;
  if (error) return <p className="error-text">⚠️ {error}</p>;
  if (!stats) return <p>No data found</p>;

  return (
    <div className="dashboard-layout">

      {/* ---------- Sidebar ---------- */}
      <Sidebar />

      {/* ---------- Main Content ---------- */}
      <main className="dashboard-main">
        <h2 className="page-title">Overview</h2>

        {/* ---------- Top Statistic Cards ---------- */}
        <div className="stat-grid">

          <div className="stat-card">
            <p className="stat-title">Total Conversations</p>
            <h3 className="stat-value">{stats.total_conversations ?? 0}</h3>
            <span className="stat-change">↑ 15% Up from last hour</span>
          </div>

          <div className="stat-card">
            <p className="stat-title">Active</p>
            <h3 className="stat-value">{stats.active_conversations ?? 0}</h3>
            <span className="stat-change">↑ 10% This week</span>
          </div>

          <div className="stat-card">
            <p className="stat-title">Waiting</p>
            <h3 className="stat-value">{stats.waiting_conversations ?? 0}</h3>
            <span className="stat-change">↓ 5% vs yesterday</span>
          </div>

          <div className="stat-card">
            <p className="stat-title">Escalated</p>
            <h3 className="stat-value">{stats.escalated_conversations ?? 0}</h3>
            <span className="stat-change">↑ 12% from last hour</span>
          </div>

          {/* ⭐ NEW — CLOSED CONVERSATIONS */}
          <div className="stat-card">
            <p className="stat-title">Closed</p>
            <h3 className="stat-value">{stats.resolved_conversations ?? 0}</h3>
            <span className="stat-change">↑ 8% Closed Today</span>
          </div>

        </div>

        {/* ---------- Target Chart Section ---------- */}
        <section className="target-section">
          <div className="target-card">
            <div className="chart-section">
              <TargetChart
                data={{
                  total: stats.total_conversations ?? 0,
                  active: stats.active_conversations ?? 0,
                  waiting: stats.waiting_conversations ?? 0,
                  escalated: stats.escalated_conversations ?? 0,
                  closed: stats.resolved_conversations ?? 0, // ⭐ Added to chart
                }}
              />
            </div>
          </div>
        </section>

        {/* ---------- Agents Table ---------- */}
        <section className="table-section">
          <h3>Agents</h3>
          <TicketTable />
        </section>

      </main>
    </div>
  );
}

