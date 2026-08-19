import React, { useState } from "react";
import { Layout, Menu, Tooltip, Switch } from "antd";
import {
  FileOutlined,
  UserOutlined,
  PieChartOutlined,
  LogoutOutlined,
  TeamOutlined,
  ProfileOutlined,
} from "@ant-design/icons";
import VouchersList from "./VouchersList";
import UserManagement from "./UserManagement";
import Statistics from "./Statistics";
import AdminUserManagement from "./AdminUserManagement"; // Neue Komponente importieren
import RestaurantProfile from "./RestaurantProfile"; // Neue Komponente importieren

const { Header, Content, Sider } = Layout;

function Dashboard({ onLogout }) {
  const [darkMode, setDarkMode] = useState(false);
  const [selectedTab, setSelectedTab] = useState("vouchers");

  const menuItems = [
    {
      key: "vouchers",
      icon: <FileOutlined />,
      label: "Vouchers",
    },
    {
      key: "users",
      icon: <TeamOutlined />,
      label: "Admin User Management", // Admin-seitiges Benutzermanagement
    },
    {
      key: "profile",
      icon: <ProfileOutlined />,
      label: "Restaurant Profile", // Restaurant-Profil für Restaurant-Benutzer
    },
    {
      key: "statistics",
      icon: <PieChartOutlined />,
      label: "Statistics",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: onLogout,
    },
  ];

  const toggleDarkMode = () => {
    setDarkMode((prevMode) => !prevMode);
    document.body.style.backgroundColor = darkMode ? "#ffffff" : "#1e1e1e";
  };

  const renderContent = () => {
    switch (selectedTab) {
      case "vouchers":
        return <VouchersList />;
      case "users":
        return <AdminUserManagement />; // Neue Komponente für Admin
      case "profile":
        return <RestaurantProfile />; // Neue Komponente für Restaurantbenutzer
      case "statistics":
        return <Statistics />;
      default:
        return <div>Welcome to the Dashboard</div>;
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: darkMode ? "#1e1e1e" : "#ffffff",
          color: darkMode ? "#ffffff" : "#000000",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <h1 style={{ margin: 0 }}>Hungry Bird Admin Portal</h1>
        <Tooltip title="Dark Mode is still under development">
          <Switch
            checked={darkMode}
            onChange={toggleDarkMode}
            checkedChildren="Dark"
            unCheckedChildren="Light"
          />
        </Tooltip>
      </Header>
      <Layout>
        <Sider collapsible theme={darkMode ? "dark" : "light"}>
          <Menu
            theme={darkMode ? "dark" : "light"}
            defaultSelectedKeys={["vouchers"]}
            mode="inline"
            items={menuItems}
            onClick={({ key }) => setSelectedTab(key)}
          />
        </Sider>
        <Layout>
          <Content
            style={{
              margin: "16px",
              background: darkMode ? "#1e1e1e" : "#f5f5f5",
              padding: "16px",
              color: darkMode ? "#ffffff" : "#000000",
              borderRadius: "8px",
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}

export default Dashboard;
