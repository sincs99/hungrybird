import React from "react";
import { Typography, Card } from "antd";

const { Title } = Typography;

const Statistics = () => {
  return (
    <div style={{ padding: "20px" }}>
      <Title level={3}>Statistiken</Title>
      <Card style={{ marginTop: "20px", padding: "20px" }}>
        <p>Hier werden zukünftige Statistiken angezeigt.</p>
      </Card>
    </div>
  );
};

export default Statistics;
