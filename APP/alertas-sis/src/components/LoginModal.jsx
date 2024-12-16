// import React, { useState } from 'react';
// import axios from 'axios';
// import '../styles/Login.css';

// const LoginModal = ({ onLogin, onClose }) => {
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');

//   // Usuario y contraseña de prueba
//   const testUser = {
//     username: 'admin',
//     password: 'admin'
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // Verifica si el usuario y la contraseña coinciden con el usuario de prueba
//     if (username === testUser.username && password === testUser.password) {
//       alert('Inicio de sesión exitoso (usuario de prueba)');
//       onLogin(username);
//       return;
//     }

//     // Si no es el usuario de prueba, realiza la validación con la base de datos
//     try {
//       const response = await axios.post('http://localhost:5000/api/login', {
//         username,
//         password
//       });

//       if (response.data.success) {
//         onLogin(username);
//       } else {
//         alert(response.data.message);
//       }
//     } catch (err) {
//       console.error('Error al iniciar sesión:', err);
//       alert('Error al iniciar sesión. Por favor, intenta de nuevo.');
//     }
//   };

//   return (
//     <div className="modal-overlay">
//       <div className="modal-content-Log">
//         <button className="close-button" onClick={onClose}>X</button>
        
//         <h2>Acceso a usuarios</h2>
        
//         <form onSubmit={handleSubmit}>
//           <input
//             type="text"
//             placeholder="Usuario"
//             value={username}
//             onChange={(e) => setUsername(e.target.value)}
//             required
//           />
//           <input
//             type="password"
//             placeholder="Contraseña"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             required
//           />
//           <button type="submit" className="login-buttonIN">Ingresar</button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default LoginModal;

import React, { useState } from 'react';
import axios from 'axios'; 
import '../styles/Login.css';

const LoginModal = ({ onLogin, onClose }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(''); 

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post('http://localhost:5000/api/login', {
        username,
        password
      });

      if (response.data.success) {
        onLogin(username);
      } else {
        alert(response.data.message); 
      }
    } catch (err) {
      console.error('Error al iniciar sesión:', err);
      alert('Error al iniciar sesión. Por favor, intenta de nuevo.');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content-Log">
        <button className="close-button" onClick={onClose}>X</button>
        
        <h2>Acceso a usuarios</h2>
        
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            placeholder="Usuario" 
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
          <button type="submit" className="login-buttonIN">Ingresar</button>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;

