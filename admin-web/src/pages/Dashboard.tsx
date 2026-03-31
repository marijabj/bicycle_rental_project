import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import './Dashboard.css';

interface Stats {
  ukupnoBicikala: number;
  iznajmljeno: number;
  naOdrzavanju: number;
  prijavljeniProblemi: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/dashboard/stats")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Dashboard error:", err));
  }, []);

  const cards = [
    { title: "Ukupan broj bicikala", value: stats?.ukupnoBicikala ?? 0 },
    { title: "Trenutno iznajmljeni bicikli", value: stats?.iznajmljeno ?? 0 },
    { title: "Bicikli na održavanju", value: stats?.naOdrzavanju ?? 0 },
    { title: "Prijavljeni problemi", value: stats?.prijavljeniProblemi ?? 0 },
  ];

  return (
    <Layout>
      <div className="dashboard-cards-container">
        {cards.map((stat, index) => (
          <div className="dashboard-card text-center p-3" key={index}>
            <h5>{stat.title}</h5>
            <h2 className="mt-2">{stat.value}</h2>
          </div>
        ))}
      </div>
    </Layout>
  );
};

export default Dashboard;
