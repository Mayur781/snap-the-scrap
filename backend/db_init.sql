-- Database and Table Creation script for Snap the Scrap
-- If database doesn't exist, create it manually or run this query:
-- CREATE DATABASE SnapTheScrap;
-- USE SnapTheScrap;

-- 1. Create Users Table
IF OBJECT_ID('dbo.Users', 'U') IS NULL
BEGIN
    CREATE TABLE Users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) NOT NULL UNIQUE,
        password_hash NVARCHAR(255) NOT NULL,
        phone NVARCHAR(50),
        address NVARCHAR(MAX),
        created_at DATETIME DEFAULT GETDATE()
    );
END

-- 2. Create Traders Table
IF OBJECT_ID('dbo.Traders', 'U') IS NULL
BEGIN
    CREATE TABLE Traders (
        id INT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        business_name NVARCHAR(255),
        phone NVARCHAR(50) NOT NULL,
        email NVARCHAR(255),
        address NVARCHAR(MAX),
        latitude DECIMAL(9,6),
        longitude DECIMAL(9,6),
        accepted_plastic_types NVARCHAR(500) NOT NULL, -- Comma-separated types e.g. "PET,HDPE,PP"
        is_available BIT DEFAULT 1
    );
END

-- 3. Create PlasticItems Table
IF OBJECT_ID('dbo.PlasticItems', 'U') IS NULL
BEGIN
    CREATE TABLE PlasticItems (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT FOREIGN KEY REFERENCES Users(id) ON DELETE CASCADE,
        image_url NVARCHAR(500),
        plastic_type NVARCHAR(50) NOT NULL, -- PET, HDPE, PVC, LDPE, PP, PS, Other
        weight_kg DECIMAL(10,2) NOT NULL,
        description NVARCHAR(MAX),
        status NVARCHAR(50) DEFAULT 'pending', -- pending, collected
        created_at DATETIME DEFAULT GETDATE()
    );
END

-- 4. Create Pickups Table
IF OBJECT_ID('dbo.Pickups', 'U') IS NULL
BEGIN
    CREATE TABLE Pickups (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT FOREIGN KEY REFERENCES Users(id),
        trader_id INT FOREIGN KEY REFERENCES Traders(id) ON DELETE CASCADE,
        plastic_item_id INT FOREIGN KEY REFERENCES PlasticItems(id),
        scheduled_date DATE NOT NULL,
        status NVARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, cancelled
        notes NVARCHAR(MAX),
        created_at DATETIME DEFAULT GETDATE()
    );
END

-- Seed 5 sample traders if Traders table is empty
IF NOT EXISTS (SELECT 1 FROM Traders)
BEGIN
    INSERT INTO Traders (name, business_name, phone, email, address, latitude, longitude, accepted_plastic_types, is_available)
    VALUES 
    (N'John Doe', N'EcoCycle Solutions', N'+1 555-0199', N'contact@ecocycle.com', N'123 Green Valley Road, Eco City', 37.774929, -122.419416, N'PET,HDPE,PP', 1),
    (N'Sarah Jenkins', N'GreenEarth Traders', N'+1 555-0245', N'sarah@greenearth.com', N'456 Redwood Boulevard, Forest Hills', 37.789172, -122.401447, N'PVC,LDPE,PP', 1),
    (N'Robert Chen', N'PolyRecycle Co.', N'+1 555-0377', N'info@polyrecycle.com', N'789 Industry Ave, Tech District', 37.762145, -122.438947, N'PET,PP,PS', 1),
    (N'Elena Rostova', N'ScrapMaster Recycling', N'+1 555-0488', N'elena@scrapmaster.com', N'101 Recycling Street, Downtown', 37.778945, -122.411234, N'PET,HDPE,LDPE,PP,PS,Other', 1),
    (N'Michael Green', N'PurePlanet Waste', N'+1 555-0599', N'michael@pureplanet.com', N'202 Clean Air Way, Ocean Breeze', 37.750123, -122.420987, N'HDPE,LDPE,Other', 1);
END
