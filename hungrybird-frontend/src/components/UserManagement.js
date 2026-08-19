import React from "react";
import { Typography, Card } from "antd";

const { Title } = Typography;

const UserManagement = () => {
  return (
    <div style={{ padding: "20px" }}>
      <Title level={3}>Benutzerverwaltung</Title>
      <Card style={{ marginTop: "20px", padding: "20px" }}>
        <p>Hier wird die Benutzerverwaltung integriert.</p>
      </Card>
    </div>
  );
};

export default UserManagement;
