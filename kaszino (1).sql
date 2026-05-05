-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 05, 2026 at 01:44 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kaszino`
--

-- --------------------------------------------------------

--
-- Table structure for table `felhasználóadatok`
--

CREATE TABLE `felhasználóadatok` (
  `Id` int(11) NOT NULL,
  `Nev` longtext NOT NULL,
  `Email` longtext NOT NULL,
  `Jelszo` longtext NOT NULL,
  `Eletkor` int(11) NOT NULL,
  `Egyenleg` int(11) NOT NULL,
  `Admin` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `felhasználóadatok`
--

INSERT INTO `felhasználóadatok` (`Id`, `Nev`, `Email`, `Jelszo`, `Eletkor`, `Egyenleg`, `Admin`) VALUES
(1, 'szabó úr', 'kende@gmail.com', '12345678asd', 19, 13500, 1),
(2, 'Zbyte', 'zbyte@gmail.com', 'asdasd', 45, 10000, 0),
(4, 'nevtelenke', 'bittm@gmail.com', 'J2L=m=P)rcuQ3s:', 19, 0, 0),
(5, 'szebasztian', 'sajnalomdd@gmail.com', 'asder123', 113, 10000, 0),
(6, 'kornel', 'kornel@gmail.com', 'asd123', 19, 100000800, 0),
(7, 'kedves enber\r\n\r\nkedves enber', 'idk45@gmail.com', 'idk1234', 34, 10000, 0),
(8, 'Zbyte2', 'asdfghj@gmail.com', 'asdfgh', 34, 6600, 0),
(9, 'Zsombor', 'asddd1234@gmail.com', 'idkk1234', 43, 10000, 0);

-- --------------------------------------------------------

--
-- Table structure for table `játékokadatai`
--

CREATE TABLE `játékokadatai` (
  `JátékId` int(11) NOT NULL,
  `FelhasznaloId` int(11) NOT NULL,
  `JatekTipus` longtext NOT NULL,
  `Tet` int(11) NOT NULL,
  `Nyeremeny` int(11) NOT NULL,
  `Datum` datetime(6) NOT NULL,
  `Nyerovonalak` int(11) DEFAULT NULL,
  `EgyenlegJatekElott` int(11) NOT NULL,
  `EgyenlegJatekUtan` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `játékokadatai`
--

INSERT INTO `játékokadatai` (`JátékId`, `FelhasznaloId`, `JatekTipus`, `Tet`, `Nyeremeny`, `Datum`, `Nyerovonalak`, `EgyenlegJatekElott`, `EgyenlegJatekUtan`) VALUES
(1, 1, 'dice', 100, 0, '2026-05-05 12:19:04.404971', 5, 10000, 9900),
(2, 1, 'dice', 100, 0, '2026-05-05 12:19:07.515708', 5, 9900, 9800),
(3, 1, 'dice', 100, 0, '2026-05-05 12:19:09.675854', 5, 9800, 9700),
(4, 1, 'dice', 100, 0, '2026-05-05 12:19:12.353091', 5, 9700, 9600),
(5, 1, 'dice', 100, 0, '2026-05-05 12:19:14.218954', 5, 9600, 9500),
(6, 1, 'dice', 100, 0, '2026-05-05 12:19:53.212740', 5, 9500, 9400),
(7, 1, 'dice', 100, 0, '2026-05-05 12:19:56.066568', 5, 9400, 9300),
(8, 1, 'dice', 100, 0, '2026-05-05 12:20:00.939888', 5, 9300, 9200),
(9, 1, 'dice', 100, 0, '2026-05-05 12:20:02.902677', 5, 9200, 9100),
(10, 1, 'dice', 100, 0, '2026-05-05 12:20:04.902247', 5, 9100, 9000),
(11, 1, 'dice', 100, 40, '2026-05-05 12:20:08.939581', 5, 9000, 8940),
(12, 1, 'dice', 100, 0, '2026-05-05 12:20:41.291471', 5, 8940, 8840),
(13, 1, 'dice', 100, 0, '2026-05-05 12:21:22.720160', 5, 8840, 8740),
(14, 1, 'dice', 100, 0, '2026-05-05 12:21:28.938457', 5, 8740, 8640),
(15, 4, 'dice', 100, 0, '2026-05-05 12:31:19.475748', 5, 10000, 9900),
(61, 6, 'dice', 100, 0, '2026-05-05 12:33:00.395272', 5, 10000, 9900),
(68, 6, 'dice', 100, 0, '2026-05-05 12:33:09.690672', 5, 9900, 9800),
(69, 4, 'dice', 100, 0, '2026-05-05 12:39:37.533859', 5, 9900, 9800),
(70, 4, 'dice', 100, 0, '2026-05-05 12:39:44.573297', 5, 9800, 9700),
(71, 4, 'dice', 1000, 0, '2026-05-05 12:40:06.979995', 5, 9700, 8700),
(72, 4, 'dice', 1000, 0, '2026-05-05 12:40:09.301512', 5, 8700, 7700),
(73, 4, 'dice', 1000, 0, '2026-05-05 12:40:11.413533', 5, 7700, 6700),
(74, 4, 'dice', 1000, 0, '2026-05-05 12:40:13.486851', 5, 6700, 5700),
(75, 4, 'dice', 1000, 0, '2026-05-05 12:40:15.270083', 5, 5700, 4700),
(76, 4, 'dice', 1000, 800, '2026-05-05 12:40:17.282145', 5, 4700, 4500),
(77, 4, 'dice', 1000, 0, '2026-05-05 12:40:19.279654', 5, 4500, 3500),
(78, 4, 'dice', 1000, 0, '2026-05-05 12:40:21.329710', 5, 3500, 2500),
(79, 4, 'dice', 1000, 0, '2026-05-05 12:40:26.377765', 5, 2500, 1500),
(80, 4, 'dice', 1000, 0, '2026-05-05 12:40:28.568609', 5, 1500, 500),
(81, 4, 'dice', 500, 0, '2026-05-05 12:40:44.662063', 5, 500, 0),
(82, 1, 'dice', 100, 0, '2026-05-05 12:57:21.835534', 5, 8640, 8540),
(83, 1, 'dice', 100, 60, '2026-05-05 12:57:23.484745', 5, 8540, 8500),
(84, 1, 'blackjack', 5000, 10000, '2026-05-05 13:00:23.282623', NULL, 3500, 8500),
(85, 8, 'dice', 100, 0, '2026-05-05 13:01:15.719288', 5, 35000, 34900),
(86, 8, 'dice', 100, 0, '2026-05-05 13:01:17.745241', 5, 34900, 34800),
(87, 8, 'dice', 100, 0, '2026-05-05 13:01:19.719788', 5, 34800, 34700),
(88, 8, 'dice', 100, 0, '2026-05-05 13:01:21.805554', 5, 34700, 34600),
(89, 8, 'blackjack', 2000, 0, '2026-05-05 13:01:32.840349', NULL, 32600, 29600),
(90, 8, 'blackjack', 20000, 20000, '2026-05-05 13:01:38.552698', NULL, 21600, 21600),
(91, 8, 'blackjack', 20000, 0, '2026-05-05 13:01:47.050693', NULL, 21600, -3400);

-- --------------------------------------------------------

--
-- Table structure for table `kaszinóbevitel`
--

CREATE TABLE `kaszinóbevitel` (
  `TranzakcióId` int(11) NOT NULL,
  `FelhasználóId` int(11) NOT NULL,
  `Dátum` datetime(6) NOT NULL,
  `Bevitel` int(11) NOT NULL,
  `Kiadás` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `__efmigrationshistory`
--

CREATE TABLE `__efmigrationshistory` (
  `MigrationId` varchar(150) NOT NULL,
  `ProductVersion` varchar(32) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `__efmigrationshistory`
--

INSERT INTO `__efmigrationshistory` (`MigrationId`, `ProductVersion`) VALUES
('20260505101253_init', '8.0.20');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `felhasználóadatok`
--
ALTER TABLE `felhasználóadatok`
  ADD PRIMARY KEY (`Id`);

--
-- Indexes for table `játékokadatai`
--
ALTER TABLE `játékokadatai`
  ADD PRIMARY KEY (`JátékId`),
  ADD KEY `IX_JátékokAdatai_FelhasznaloId` (`FelhasznaloId`);

--
-- Indexes for table `kaszinóbevitel`
--
ALTER TABLE `kaszinóbevitel`
  ADD PRIMARY KEY (`TranzakcióId`);

--
-- Indexes for table `__efmigrationshistory`
--
ALTER TABLE `__efmigrationshistory`
  ADD PRIMARY KEY (`MigrationId`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `felhasználóadatok`
--
ALTER TABLE `felhasználóadatok`
  MODIFY `Id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `játékokadatai`
--
ALTER TABLE `játékokadatai`
  MODIFY `JátékId` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=92;

--
-- AUTO_INCREMENT for table `kaszinóbevitel`
--
ALTER TABLE `kaszinóbevitel`
  MODIFY `TranzakcióId` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `játékokadatai`
--
ALTER TABLE `játékokadatai`
  ADD CONSTRAINT `FK_JátékokAdatai_FelhasználóAdatok_FelhasznaloId` FOREIGN KEY (`FelhasznaloId`) REFERENCES `felhasználóadatok` (`Id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
