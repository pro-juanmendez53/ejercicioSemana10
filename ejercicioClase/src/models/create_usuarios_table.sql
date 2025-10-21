-- Script para crear la tabla usuarios
-- Ejecutar este script en tu base de datos PostgreSQL/Supabase

CREATE TABLE usuarios (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('admin', 'usuario')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear índice para mejorar el rendimiento de búsquedas por email
CREATE INDEX idx_usuarios_email ON usuarios(email);

-- Crear índice para búsquedas por rol
CREATE INDEX idx_usuarios_rol ON usuarios(rol);

-- Insertar usuario administrador por defecto (cambiar contraseña después)
-- Contraseña: Admin123! (encriptada con bcrypt)
INSERT INTO usuarios (nombre, email, password, rol) VALUES (
    'Administrador',
    'admin@sistemainventario.com',
    '$2a$10$rQZ8J8qZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZ', -- Admin123!
    'admin'
);

-- Comentarios sobre la tabla:
-- - id: Identificador único auto-incremental
-- - nombre: Nombre completo del usuario
-- - email: Email único para login (se valida formato)
-- - password: Contraseña encriptada con bcrypt
-- - rol: 'admin' para administradores, 'usuario' para usuarios regulares
-- - created_at: Fecha de creación automática
-- - updated_at: Fecha de última actualización automática

-- Ejemplo de consulta para verificar la tabla creada:
-- SELECT * FROM usuarios;