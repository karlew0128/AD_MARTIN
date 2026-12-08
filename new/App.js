import { useState } from 'react';
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import './App.css';

import AddTask from './components/AddTask';
import Calendar from './components/Calendar';
import Conflicts from './components/Conflicts';
import Dashboard from './components/Dashboard';
import DeadlineAlert from './components/DeadlineAlert';
import Notifications from './components/Notifications';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Register from './pages/Register';
import Reports from './pages/Reports';
import { TaskProvider } from './context/TaskContext';

function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />
      <main className={`app-main${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/add" element={<AddTask />} />
            <Route path="/add/:id" element={<AddTask />} />
            <Route path="/alerts" element={<DeadlineAlert />} />
            <Route path="/conflicts" element={<Conflicts />} />
            <Route
              path="/notifications"
              element={
                <section className="page notifications-page">
                  <h2>Notifications</h2>
                  <Notifications />
                </section>
              }
            />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </TaskProvider>
  );
}

export default App;
