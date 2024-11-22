--Nombre Alarmas
------Usuarios------
--Nombre
--Password 
-------Sismos-------
--Magnitud  
--Fehca y Hora 
--Epicentro  (varchar) 
--Profundidad
-------Activaciones-------
--ID Autoincrement
--Nombre
--Tipo 
--Hora y Fecha
------Parametros--------
--MagnitudMax 
--RadioMax
--MagnitudMed
--RadioMed
--MagnitudMin
--RadioMin

CREATE DATABASE Alarmas;
USE Alarmas;
-- Tabla Usuarios
CREATE TABLE Usuarios (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
);

--Tabla Sismos
CREATE TABLE Sismos (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Magnitud DECIMAL(3,1) CHECK (Magnitud >= 0) NOT NULL,
    FechaHora DATETIME NOT NULL,
    Epicentro VARCHAR(100) NOT NULL,
    Profundidad DECIMAL(5,2),
    Latitud VARCHAR(50) NOT NULL,
    Longitud VARCHAR(50) NOT NULL,
);

--Tabla Activaciones
CREATE TABLE Activaciones (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL,
    Tipo VARCHAR(50) NOT NULL,
    FechaHora DATETIME NOT NULL,s
);

CREATE TABLE Parametros (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    Intensidad1 VARCHAR(50) NOT NULL,
    Intensidad2 VARCHAR(50),
    Intensidad3 VARCHAR(50),
    Radio DECIMAL(5,2) NOT NULL,
    UNIQUE (ID)
);

