# Actividad 4: Transaccionalidad en Sistemas de Reservas de Cine

## 🗄️ Script SQL de Inicialización

Cree las tablas correspondientes e inserte la data de control ejecutando este script en pgAdmin:

```sql
CREATE TABLE funciones (
    id SERIAL PRIMARY KEY,
    pelicula VARCHAR(150) NOT NULL,
    asientos_disponibles INT NOT NULL
);

CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    funcion_id INT REFERENCES funciones(id) ON DELETE CASCADE,
    cantidad_boletos INT NOT NULL,
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO funciones (pelicula, asientos_disponibles) VALUES
('Resident Evil: Requiem', 50),
('Inception', 5),
('Pulp Fiction', 0);
```
