import React, { useState, useEffect, useCallback } from "react";
import { Table, Button, Modal, Form, Input, message } from "antd";
import { fetchUsers, createUser, deleteUser } from "../services/api";

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // fetchUsers als Callback definieren
  const fetchUserList = useCallback(async () => {
    try {
      const response = await fetchUsers(); // API-Aufruf
      setUsers(response.data.users); // Benutzerdaten setzen
    } catch (error) {
      message.error("Fehler beim Abrufen der Benutzer.");
      console.error(error);
    }
  }, []); // Leere Abhängigkeit sorgt dafür, dass der Hook nur einmal erstellt wird

  const handleCreateUser = async (values) => {
    try {
      await createUser(values); // API-Aufruf
      message.success("Benutzer erfolgreich erstellt.");
      setIsModalOpen(false);
      form.resetFields();
      fetchUserList(); // Aktualisieren der Benutzerliste
    } catch (error) {
      message.error("Fehler beim Erstellen des Benutzers.");
      console.error(error);
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await deleteUser(id); // API-Aufruf
      message.success("Benutzer erfolgreich gelöscht.");
      fetchUserList(); // Aktualisieren der Benutzerliste
    } catch (error) {
      message.error("Fehler beim Löschen des Benutzers.");
      console.error(error);
    }
  };

  // Benutzerliste beim Laden abrufen
  useEffect(() => {
    fetchUserList();
  }, [fetchUserList]); // fetchUserList als Abhängigkeit

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "Benutzername",
      dataIndex: "username",
      key: "username",
    },
    {
      title: "E-Mail",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Rolle",
      dataIndex: "role",
      key: "role",
    },
    {
      title: "Aktionen",
      key: "actions",
      render: (_, record) => (
        <Button danger onClick={() => handleDeleteUser(record.id)}>
          Löschen
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Button
        type="primary"
        onClick={() => setIsModalOpen(true)}
        style={{ marginBottom: "20px" }}
      >
        Benutzer hinzufügen
      </Button>
      <Table dataSource={users} columns={columns} rowKey="id" bordered />
      <Modal
        title="Neuen Benutzer erstellen"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => {
          form.validateFields().then(handleCreateUser);
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="Benutzername"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="E-Mail"
            rules={[{ required: true, type: "email" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label="Passwort"
            rules={[{ required: true }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item name="role" label="Rolle">
            <Input defaultValue="restaurant_user" disabled />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminUserManagement;
