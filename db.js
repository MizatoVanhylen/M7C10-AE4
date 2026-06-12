const { Pool } = require('pg');
require('dotenv').config();

const config = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowExitOnIdle: process.env.ALLOW_EXIT_ON_IDLE === 'true',
};

const pool = new Pool(config);

const realizarReserva = async (funcionId, cantidadBoletos) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN;');
    const checkQuery = 'SELECT pelicula, asientos_disponibles FROM funciones WHERE id = $1;';
    const { rows } = await client.query(checkQuery, [funcionId]);

    if (rows.length === 0) {
      throw new Error("La función de cine solicitada no existe.");
    }

    const funcion = rows[0];
    if (funcion.asientos_disponibles < cantidadBoletos) {
      throw new Error(`Asientos insuficientes. Solo quedan ${funcion.asientos_disponibles} disponibles para la película: ${funcion.pelicula}.`);
    }

    const insertReservaQuery = 'INSERT INTO reservas (funcion_id, cantidad_boletos) VALUES ($1, $2) RETURNING *;';
    const reservaResult = await client.query(insertReservaQuery, [funcionId, cantidadBoletos]);

    const updateFuncionQuery = 'UPDATE funciones SET asientos_disponibles = asientos_disponibles - $1 WHERE id = $2;';
    await client.query(updateFuncionQuery, [cantidadBoletos, funcionId]);

    await client.query('COMMIT;');

    return {
      success: true,
      message: "Reserva completada con éxito.",
      reserva: reservaResult.rows[0]
    };

  } catch (error) {
    await client.query('ROLLBACK;');
    console.error("Transacción abortada. Cambios revertidos en la BD por:", error.message);
    throw error;
  } finally {
    client.release();
  }
};

module.exports = { realizarReserva };