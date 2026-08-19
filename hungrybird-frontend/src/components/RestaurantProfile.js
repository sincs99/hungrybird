import React, { useState, useEffect } from "react";
import { Form, Input, Button, message, Upload } from "antd";

const RestaurantProfile = () => {
  const [form] = Form.useForm();

  const fetchProfile = () => {
    // API-Aufruf zum Abrufen der Profildaten
  };

  const handleUpdateProfile = (values) => {
    // API-Aufruf zum Aktualisieren des Profils
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <Form form={form} layout="vertical" onFinish={handleUpdateProfile}>
      <Form.Item name="restaurant_name" label="Restaurant Name">
        <Input />
      </Form.Item>
      <Form.Item name="restaurant_address" label="Adresse">
        <Input />
      </Form.Item>
      <Form.Item name="restaurant_image" label="Bild">
        <Upload />
      </Form.Item>
      <Button type="primary" htmlType="submit">
        Speichern
      </Button>
    </Form>
  );
};

export default RestaurantProfile;
