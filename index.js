const express = require('express');
const cors = require('cors');
const { realizarReserva } = require('./db.js');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API de Cine con Transacciones BEGIN-COMMIT-ROLLBACK corriendo perfectamente.');
});

app.post('/reservar', async (req, res) => {
  try {
    const { funcion_id, cantidad_boletos } = req.body;

    if (!funcion_id || !cantidad_boletos || cantidad_boletos <= 0) {
      return res.status(400).json({ error: 'Bad Request', message: 'ID de función y cantidad válida de boletos son requeridos.' });
    }

    const resultado = await realizarReserva(funcion_id, cantidad_boletos);
    res.status(201).json(resultado);

  } catch (error) {
    if (error.message.includes('insuficientes') || error.message.includes('no existe')) {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }

    res.status(500).json({ error: 'Internal Server Error', message: 'Error interno en el servidor de base de datos.' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor de Cine corriendo en http://localhost:${PORT}`);
});