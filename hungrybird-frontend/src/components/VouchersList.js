import React, { useEffect, useState, useCallback } from "react";
import { fetchVouchers, createVoucher, updateVoucher, deleteVoucher } from "../services/api";
import { Table, Typography, Alert, Spin, Button, Modal, Form, Input, message } from "antd";
import PaginationComponent from "./Pagination";

const { Title } = Typography;

function VouchersList() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentVoucher, setCurrentVoucher] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalVouchers, setTotalVouchers] = useState(0);

  const [form] = Form.useForm();

  const fetchVoucherList = useCallback(() => {
    setLoading(true);
    fetchVouchers("", currentPage, pageSize)
      .then((response) => {
        setVouchers(response.data.vouchers || []);
        setTotalVouchers(response.data.total || 0);
        setLoading(false);
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          setError("Nicht autorisiert. Bitte melden Sie sich erneut an.");
          localStorage.removeItem("authToken");
          window.location.href = "/login";
        } else {
          setError("Fehler beim Laden der Vouchers");
        }
        setLoading(false);
      });
  }, [currentPage, pageSize]);

  useEffect(() => {
    fetchVoucherList();
  }, [fetchVoucherList]);

  const handleAddVoucher = () => {
    form.validateFields()
      .then((values) => {
        const apiCall = isEditMode
          ? updateVoucher(currentVoucher.id, values)
          : createVoucher(values);

        apiCall
          .then(() => {
            message.success(isEditMode ? "Voucher erfolgreich aktualisiert!" : "Voucher erfolgreich hinzugefügt!");
            setIsModalOpen(false);
            fetchVoucherList();
          })
          .catch(() => {
            message.error(isEditMode ? "Fehler beim Aktualisieren des Vouchers!" : "Fehler beim Hinzufügen des Vouchers!");
          });
      })
      .catch((info) => {
        console.log("Fehler im Formular:", info);
      });
  };

  const handleDeleteVoucher = (id) => {
    Modal.confirm({
      title: "Möchten Sie diesen Voucher wirklich löschen?",
      onOk: () => {
        deleteVoucher(id)
          .then(() => {
            message.success("Voucher erfolgreich gelöscht!");
            fetchVoucherList();
          })
          .catch(() => message.error("Fehler beim Löschen des Vouchers!"));
      },
    });
  };

  const handleEditVoucher = (voucher) => {
    setCurrentVoucher(voucher);
    setIsEditMode(true);
    setIsModalOpen(true);
    form.setFieldsValue(voucher);
  };

  const columns = [
    { title: "ID", dataIndex: "id", key: "id" },
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Description", dataIndex: "description", key: "description" },
    { title: "Discount", dataIndex: "discount", key: "discount", render: (text) => `${text}%` },
    { title: "Created By", dataIndex: "created_by", key: "created_by" },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <>
          <Button type="link" onClick={() => handleEditVoucher(record)}>
            Bearbeiten
          </Button>
          <Button type="link" danger onClick={() => handleDeleteVoucher(record.id)}>
            Löschen
          </Button>
        </>
      ),
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Title>Voucher Management</Title>
      {error ? (
        <Alert message={error} type="error" showIcon />
      ) : loading ? (
        <Spin size="large" />
      ) : (
        <>
          <Button
            type="primary"
            style={{ marginBottom: "20px" }}
            onClick={() => {
              setIsModalOpen(true);
              setIsEditMode(false);
              form.resetFields();
            }}
          >
            Neuer Voucher
          </Button>
          <Table
            dataSource={vouchers}
            columns={columns}
            rowKey="id"
            bordered
            pagination={false}
          />
          <PaginationComponent
            currentPage={currentPage}
            total={totalVouchers}
            pageSize={pageSize}
            onChange={(page, pageSize) => {
              setCurrentPage(page);
              setPageSize(pageSize);
            }}
          />
        </>
      )}

      <Modal
        title={isEditMode ? "Voucher bearbeiten" : "Neuen Voucher hinzufügen"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleAddVoucher}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true, message: "Titel ist erforderlich!" }]}>
            <Input placeholder="Geben Sie den Titel ein" />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ required: true, message: "Beschreibung ist erforderlich!" }]}>
            <Input.TextArea placeholder="Geben Sie die Beschreibung ein" />
          </Form.Item>
          <Form.Item name="discount" label="Discount (%)" rules={[{ required: true, message: "Rabatt ist erforderlich!" }]}>
            <Input type="number" placeholder="Geben Sie den Rabatt ein" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default VouchersList;
