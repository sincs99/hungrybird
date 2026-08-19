import React, { useState } from 'react';
import { Input, Button, Form, notification, Divider, Modal } from 'antd';
import { Link } from 'react-router-dom';
import logo from '../img/logohungrybird.jpg'; // Logo importieren

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');

  const handleLogin = async (values) => {
    const { username, password } = values;

    if (typeof onLogin !== 'function') {
      console.error('onLogin ist keine Funktion! Bitte übergebe eine gültige Funktion als Prop.');
      notification.error({
        message: 'Fehler',
        description: 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es später erneut.',
      });
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Login erfolgreich:', data);

        // Speichern des Tokens im Local Storage
        localStorage.setItem('authToken', data.access_token);
        console.log('Token gespeichert:', localStorage.getItem('authToken'));

        // Weitergabe des Tokens an die Parent-Komponente
        if (typeof onLogin === 'function') {
          setTimeout(() => {
            onLogin(data); // Verzögerung, um sicherzustellen, dass der Token verfügbar ist
          }, 100);
        }
      } else {
        const errorData = await response.json();
        notification.error({
          message: 'Login fehlgeschlagen',
          description: errorData.message || 'Ungültige Anmeldedaten.',
        });
      }
    } catch (error) {
      console.error('Login-Fehler:', error);
      notification.error({
        message: 'Netzwerkfehler',
        description: 'Bitte versuchen Sie es später erneut.',
      });
    }
  };

  const showModal = (content) => {
    setModalContent(content);
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <div style={styles.container}>
      {/* Logo-Bereich */}
      <div style={styles.logoContainer}>
        <img src={logo} alt="Logo" style={styles.logo} />
      </div>

      <h2 style={styles.header}>Login</h2>
      <Form
        name="login_form"
        initialValues={{ username, password }}
        onFinish={handleLogin}
        layout="vertical"
      >
        <Form.Item
          label="Benutzername"
          name="username"
          rules={[{ required: true, message: 'Bitte geben Sie Ihren Benutzernamen ein' }]}
        >
          <Input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Benutzername"
            style={styles.input}
          />
        </Form.Item>

        <Form.Item
          label="Passwort"
          name="password"
          rules={[{ required: true, message: 'Bitte geben Sie Ihr Passwort ein' }]}
        >
          <Input.Password
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Passwort"
            style={styles.input}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block style={styles.submitButton}>
            Login
          </Button>
        </Form.Item>
      </Form>

      <Divider />

      <div style={styles.footer}>
        <p>© 2024 Hungry Bird</p>
        <div>
          <Link to="#" onClick={() => showModal('privacyPolicy')} style={styles.footerLink}>
            Datenschutz
          </Link>
          <Link to="#" onClick={() => showModal('terms')} style={styles.footerLink}>
            Nutzungsbedingungen
          </Link>
          <Link to="#" onClick={() => showModal('contact')} style={styles.footerLink}>
            Kontakt
          </Link>
        </div>
      </div>

      {/* Modal für die verschiedenen Inhalte */}
      <Modal
        title={
          modalContent === 'privacyPolicy'
            ? 'Datenschutzrichtlinien'
            : modalContent === 'terms'
            ? 'Nutzungsbedingungen'
            : 'Kontakt'
        }
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={[
          <Button key="back" onClick={handleCancel}>
            Schließen
          </Button>,
        ]}
      >
        {modalContent === 'privacyPolicy' && (
          <div>
            <h3>Datenschutzrichtlinien</h3>
            <p>Hier können die Datenschutzrichtlinien angezeigt werden.</p>
          </div>
        )}
        {modalContent === 'terms' && (
          <div>
            <h3>Nutzungsbedingungen</h3>
            <p>Hier können die Nutzungsbedingungen angezeigt werden.</p>
          </div>
        )}
        {modalContent === 'contact' && (
          <div>
            <h3>Kontakt</h3>
            <p>Hier können die Kontaktinformationen angezeigt werden.</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '400px',
    margin: '0 auto',
    padding: '40px',
    backgroundColor: '#f4f7fb',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
  },
  logoContainer: {
    textAlign: 'center',
    marginBottom: '20px',
  },
  logo: {
    maxWidth: '150px',
    height: 'auto',
  },
  header: {
    textAlign: 'center',
    color: '#4A90E2',
    marginBottom: '20px',
  },
  input: {
    borderRadius: '4px',
    border: '1px solid #ccc',
    marginBottom: '10px',
    padding: '10px',
  },
  submitButton: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
    color: '#fff',
    borderRadius: '4px',
    height: '40px',
  },
  footer: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#7f8c8d',
  },
  footerLink: {
    color: '#4A90E2',
    margin: '0 10px',
  },
};

export default Login;
