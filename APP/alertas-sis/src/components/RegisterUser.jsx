import React, { useState } from 'react';
import axios from 'axios';
import '../styles/Register.css';

const RegisterUser = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Usuario'); // Valor por defecto
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:5000/api/register', {
        username,
        password,
        rol: role, 
      });

      if (response.data.success) {
        setMessage('Usuario registrado correctamente');
        setUsername('');
        setPassword('');
        setRole('Usuario');
      } else {
        setMessage(response.data.message);
      }
    } catch (err) {
      console.error('Error al registrar usuario:', err);
      setMessage('Error en el registro. Intenta de nuevo.');
    }
  };

  return (
    <div className="register-container">
      <h2>Crear Usuario</h2>

      {message && <p className="message">{message}</p>}

      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Nombre de usuario" 
          value={username} 
          onChange={(e) => setUsername(e.target.value)} 
          required 
        />

        <input 
          type="password" 
          placeholder="Contraseña" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />

        <div className="role-switch">
          <label>Rol del Usuario:</label>
          <div className="switch-group">
            <button 
              type="button" 
              className={role === 'Administrador' ? 'active' : ''} 
              onClick={() => setRole('Administrador')}
            >
              Administrador
            </button>

            <button 
              type="button" 
              className={role === 'Moderador' ? 'active' : ''} 
              onClick={() => setRole('Moderador')}
            >
              Moderador
            </button>

            <button 
              type="button" 
              className={role === 'Usuario' ? 'active' : ''} 
              onClick={() => setRole('Usuario')}
            >
              Usuario
            </button>
          </div>
        </div>

        <button type="submit" className="register-button">Registrar</button>
      </form>
    </div>
  );
};

export default RegisterUser;
