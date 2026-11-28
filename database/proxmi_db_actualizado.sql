-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: proxmi_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `actividaddiaria`
--

DROP TABLE IF EXISTS `actividaddiaria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `actividaddiaria` (
  `idActividad` int NOT NULL AUTO_INCREMENT,
  `idComprador` int NOT NULL,
  `fecha` date NOT NULL,
  `pasos` int NOT NULL DEFAULT '0',
  `distanciaKm` decimal(6,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`idActividad`),
  UNIQUE KEY `uq_comprador_fecha` (`idComprador`,`fecha`),
  CONSTRAINT `fk_actividad_comprador` FOREIGN KEY (`idComprador`) REFERENCES `comprador` (`idComprador`),
  CONSTRAINT `chk_actividad_distancia` CHECK ((`distanciaKm` >= 0)),
  CONSTRAINT `chk_actividad_pasos` CHECK ((`pasos` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `actividaddiaria`
--

LOCK TABLES `actividaddiaria` WRITE;
/*!40000 ALTER TABLE `actividaddiaria` DISABLE KEYS */;
INSERT INTO `actividaddiaria` VALUES (1,1,'2026-11-11',6500,4.80),(2,1,'2026-11-20',8000,5.25);
/*!40000 ALTER TABLE `actividaddiaria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `campanapublicitaria`
--

DROP TABLE IF EXISTS `campanapublicitaria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campanapublicitaria` (
  `idCampana` int NOT NULL AUTO_INCREMENT,
  `idTienda` int NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text,
  `radioKm` decimal(6,2) NOT NULL,
  `presupuesto` decimal(10,2) NOT NULL,
  `fechaInicio` datetime NOT NULL,
  `fechaFin` datetime NOT NULL,
  `estado` enum('borrador','activa','finalizada','cancelada') NOT NULL DEFAULT 'borrador',
  PRIMARY KEY (`idCampana`),
  KEY `fk_campana_comercio` (`idTienda`),
  CONSTRAINT `fk_campana_comercio` FOREIGN KEY (`idTienda`) REFERENCES `comercio` (`idTienda`),
  CONSTRAINT `chk_campana_fechas` CHECK ((`fechaFin` > `fechaInicio`)),
  CONSTRAINT `chk_campana_presupuesto` CHECK ((`presupuesto` >= 0)),
  CONSTRAINT `chk_campana_radio` CHECK ((`radioKm` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `campanapublicitaria`
--

LOCK TABLES `campanapublicitaria` WRITE;
/*!40000 ALTER TABLE `campanapublicitaria` DISABLE KEYS */;
INSERT INTO `campanapublicitaria` VALUES (1,2,'Campaña Proxmi - Gran lanzamiento','Campaña actualizada para promocionar el comercio y atraer nuevos compradores.',8.00,250000.00,'2026-11-22 08:00:00','2026-12-22 23:59:59','cancelada'),(2,2,'campaña de prueba','es una prueba',1.00,2000.00,'2026-11-27 00:00:00','2026-11-30 00:00:00','cancelada'),(3,2,'Campaña de prueba','es solo de prueba',2.50,2500.00,'2026-11-28 00:00:00','2026-11-30 00:00:00','activa');
/*!40000 ALTER TABLE `campanapublicitaria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comercio`
--

DROP TABLE IF EXISTS `comercio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comercio` (
  `idTienda` int NOT NULL AUTO_INCREMENT,
  `idUsuario` int NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `descripcion` text,
  `direccion` varchar(255) NOT NULL,
  `latitud` decimal(10,7) DEFAULT NULL,
  `longitud` decimal(10,7) DEFAULT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idTienda`),
  UNIQUE KEY `idUsuario` (`idUsuario`),
  CONSTRAINT `fk_comercio_usuario` FOREIGN KEY (`idUsuario`) REFERENCES `usuario` (`idUsuario`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comercio`
--

LOCK TABLES `comercio` WRITE;
/*!40000 ALTER TABLE `comercio` DISABLE KEYS */;
INSERT INTO `comercio` VALUES (1,1,'Café Proxmi','Comercio de prueba para desarrollar la API','Cartagena, Colombia',10.3910000,-75.4794000,1),(2,2,'Mi Comercio Proxmi','Tienda de productos y servicios','Cartagena, Colombia',10.3335860,-75.4142386,1),(3,3,'Comercio2 de prueba','Perfil pendiente de completar','Pendiente de completar',NULL,NULL,1),(4,6,'Comercio Prueba','Perfil pendiente de completar','Pendiente de completar',NULL,NULL,1);
/*!40000 ALTER TABLE `comercio` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comprador`
--

DROP TABLE IF EXISTS `comprador`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comprador` (
  `idComprador` int NOT NULL AUTO_INCREMENT,
  `idUsuario` int NOT NULL,
  `esPrime` tinyint(1) NOT NULL DEFAULT '0',
  `metaPasos` int NOT NULL DEFAULT '8000',
  PRIMARY KEY (`idComprador`),
  UNIQUE KEY `idUsuario` (`idUsuario`),
  CONSTRAINT `fk_comprador_usuario` FOREIGN KEY (`idUsuario`) REFERENCES `usuario` (`idUsuario`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comprador`
--

LOCK TABLES `comprador` WRITE;
/*!40000 ALTER TABLE `comprador` DISABLE KEYS */;
INSERT INTO `comprador` VALUES (1,4,0,8000),(3,7,0,8000),(4,8,0,8000);
/*!40000 ALTER TABLE `comprador` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cupon`
--

DROP TABLE IF EXISTS `cupon`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cupon` (
  `idCupon` int NOT NULL AUTO_INCREMENT,
  `idRecompensa` int NOT NULL,
  `idComprador` int NOT NULL,
  `codigo` varchar(50) NOT NULL,
  `fechaEmision` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fechaVencimiento` datetime NOT NULL,
  `estado` enum('disponible','utilizado','vencido') NOT NULL DEFAULT 'disponible',
  PRIMARY KEY (`idCupon`),
  UNIQUE KEY `codigo` (`codigo`),
  UNIQUE KEY `uq_cupon_recompensa_comprador` (`idRecompensa`,`idComprador`),
  KEY `fk_cupon_recompensa` (`idRecompensa`),
  KEY `fk_cupon_comprador` (`idComprador`),
  CONSTRAINT `fk_cupon_comprador` FOREIGN KEY (`idComprador`) REFERENCES `comprador` (`idComprador`),
  CONSTRAINT `fk_cupon_recompensa` FOREIGN KEY (`idRecompensa`) REFERENCES `recompensa` (`idRecompensa`),
  CONSTRAINT `chk_cupon_fechas` CHECK ((`fechaVencimiento` > `fechaEmision`))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cupon`
--

LOCK TABLES `cupon` WRITE;
/*!40000 ALTER TABLE `cupon` DISABLE KEYS */;
INSERT INTO `cupon` VALUES (1,1,1,'PROX-7F9AC54CE8AECE35','2026-11-20 01:04:19','2026-12-19 20:04:19','utilizado');
/*!40000 ALTER TABLE `cupon` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `imagen`
--

DROP TABLE IF EXISTS `imagen`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `imagen` (
  `idImagen` int NOT NULL AUTO_INCREMENT,
  `nombreArchivo` varchar(255) NOT NULL,
  `url` varchar(500) NOT NULL,
  `hash` char(64) DEFAULT NULL,
  `tipoEntidad` enum('producto','usuario','comercio') NOT NULL,
  `idEntidad` int NOT NULL,
  `fechaCreacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idImagen`),
  KEY `idx_imagen_entidad` (`tipoEntidad`,`idEntidad`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `imagen`
--

LOCK TABLES `imagen` WRITE;
/*!40000 ALTER TABLE `imagen` DISABLE KEYS */;
INSERT INTO `imagen` VALUES (2,'22e109ce-1eba-4a33-ba2b-6a00827f1647.jpg','/uploads/imagenes/22e109ce-1eba-4a33-ba2b-6a00827f1647.jpg','cb87a50e0bfb383aa2200adac88399354543d8aa08abf71765cdb9047a4e5c44','producto',15,'2026-11-27 23:22:08'),(3,'b1be6708-029e-463d-bf7c-31186744b8e5.jpg','/uploads/imagenes/b1be6708-029e-463d-bf7c-31186744b8e5.jpg','f24174ccc77e35e49a28698a002f82f5aaf1b3ba1f966c1d2dadd64e0e66de9f','producto',14,'2026-11-27 23:24:13'),(4,'3149cd89-3d2d-487a-a1ae-d907c5fb01c9.jpg','/uploads/imagenes/3149cd89-3d2d-487a-a1ae-d907c5fb01c9.jpg','eab3c32a0d1b27a4f31ae0a9438147fe487b8c7641863a942c48e0f59977a7d9','producto',16,'2026-11-27 23:27:37'),(5,'16462f95-a22b-457b-9ea2-ab342f41b938.jpg','/uploads/imagenes/16462f95-a22b-457b-9ea2-ab342f41b938.jpg','89ac44574573c96b8616355c189bf2d7ea507c444bd223a7785cb7b935785ac7','usuario',8,'2026-11-27 23:44:15'),(6,'0c03a37a-decc-4c6a-9b97-f61429e167f1.jpg','/uploads/imagenes/0c03a37a-decc-4c6a-9b97-f61429e167f1.jpg','65e294371913b9b16e7dc0408a0ee75c4652f85a77e66c17441e1f266aa42629','comercio',2,'2026-11-27 23:51:39');
/*!40000 ALTER TABLE `imagen` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `participacionreto`
--

DROP TABLE IF EXISTS `participacionreto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `participacionreto` (
  `idParticipacion` int NOT NULL AUTO_INCREMENT,
  `idComprador` int NOT NULL,
  `idReto` int NOT NULL,
  `fechaInicio` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fechaFinalizacion` datetime DEFAULT NULL,
  `distanciaRecorridaKm` decimal(6,2) NOT NULL DEFAULT '0.00',
  `estado` enum('en_progreso','completado','cancelado') NOT NULL DEFAULT 'en_progreso',
  PRIMARY KEY (`idParticipacion`),
  UNIQUE KEY `uq_comprador_reto` (`idComprador`,`idReto`),
  KEY `fk_participacion_reto` (`idReto`),
  CONSTRAINT `fk_participacion_comprador` FOREIGN KEY (`idComprador`) REFERENCES `comprador` (`idComprador`),
  CONSTRAINT `fk_participacion_reto` FOREIGN KEY (`idReto`) REFERENCES `reto` (`idReto`),
  CONSTRAINT `chk_participacion_distancia` CHECK ((`distanciaRecorridaKm` >= 0)),
  CONSTRAINT `chk_participacion_fechas` CHECK (((`fechaFinalizacion` is null) or (`fechaFinalizacion` >= `fechaInicio`)))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `participacionreto`
--

LOCK TABLES `participacionreto` WRITE;
/*!40000 ALTER TABLE `participacionreto` DISABLE KEYS */;
INSERT INTO `participacionreto` VALUES (1,1,1,'2026-11-19 17:37:21','2026-11-19 18:00:10',5.00,'completado'),(2,3,1,'2026-11-26 03:16:11',NULL,0.00,'en_progreso');
/*!40000 ALTER TABLE `participacionreto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `producto`
--

DROP TABLE IF EXISTS `producto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `producto` (
  `idProducto` int NOT NULL AUTO_INCREMENT,
  `idTienda` int NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text,
  `categoria` varchar(80) DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idProducto`),
  KEY `fk_producto_comercio` (`idTienda`),
  CONSTRAINT `fk_producto_comercio` FOREIGN KEY (`idTienda`) REFERENCES `comercio` (`idTienda`),
  CONSTRAINT `chk_producto_precio` CHECK ((`precio` >= 0)),
  CONSTRAINT `chk_producto_stock` CHECK ((`stock` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `producto`
--

LOCK TABLES `producto` WRITE;
/*!40000 ALTER TABLE `producto` DISABLE KEYS */;
INSERT INTO `producto` VALUES (1,1,'Café americano','Café de prueba para Proxmi','Bebidas',4500.00,20,1),(2,1,'Camiseta Algodón Premium','Camiseta de corte clásico 100% algodón','Ropa',25.99,50,0),(3,1,'Termo de Acero Inoxidable','Mantiene las bebidas frías por 24 horas','Hogar',45.00,5,1),(4,1,'Llavero Metálico',NULL,NULL,4.50,100,0),(5,1,'Audífonos Bluetooth','Cancelación de ruido activa','Electrónica',89.90,12,1),(6,1,'Cuaderno Pasta Dura','80 hojas cuadriculadas','Papelería',12.50,0,1),(7,1,'Jugo de corozo','Jugo refrescante ','Bebidas',1.20,20,1),(8,1,'Jugo de Mango','Jugo refrescante ','Bebidas',1.20,15,1),(9,2,'Capuchino Vainilla 12oz','Espresso doble con leche vaporizada y un toque de vainilla.','Bebidas',7500.00,40,1),(10,2,'Croissant de Almendras','Hojaldre artesanal relleno de crema de almendras tostadas.','Panadería',6800.50,18,1),(11,2,'Limonada de Coco','Bebida frappé refrescante con leche de coco natural.','Bebidas',9200.00,25,1),(12,2,'Café Molido Orgánico 250g','Molienda media ideal para cafetera de filtro o prensa francesa.','Otros',18900.00,30,1),(13,3,'Café americano','Café de prueba para Proxmi','Bebidas',5000.00,20,1),(14,2,'GTA VI','videogame','Otros',350000.00,3,1),(15,2,'chocoramo','el mejor chopan','Panadería',1500.00,10,1),(16,2,'patacon','con todo incluye carne y queso','Comida',4000.00,30,1);
/*!40000 ALTER TABLE `producto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recompensa`
--

DROP TABLE IF EXISTS `recompensa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recompensa` (
  `idRecompensa` int NOT NULL AUTO_INCREMENT,
  `idReto` int NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `tipo` enum('descuento','producto_gratis','beneficio') NOT NULL,
  `valorDescuento` decimal(5,2) DEFAULT NULL,
  `vigenciaDias` int NOT NULL DEFAULT '30',
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idRecompensa`),
  UNIQUE KEY `uq_recompensa_reto` (`idReto`),
  CONSTRAINT `fk_recompensa_reto` FOREIGN KEY (`idReto`) REFERENCES `reto` (`idReto`),
  CONSTRAINT `chk_recompensa_descuento` CHECK (((`valorDescuento` is null) or (`valorDescuento` between 0 and 100))),
  CONSTRAINT `chk_recompensa_vigencia` CHECK ((`vigenciaDias` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recompensa`
--

LOCK TABLES `recompensa` WRITE;
/*!40000 ALTER TABLE `recompensa` DISABLE KEYS */;
INSERT INTO `recompensa` VALUES (1,1,'Descuento especial del 10%','descuento',10.00,30,1),(2,2,'black friday','descuento',15.00,30,1);
/*!40000 ALTER TABLE `recompensa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reto`
--

DROP TABLE IF EXISTS `reto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reto` (
  `idReto` int NOT NULL AUTO_INCREMENT,
  `idTienda` int NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `descripcion` text,
  `distanciaKm` decimal(6,2) NOT NULL,
  `categoriaDistancia` enum('Pan comido','Reto','Lejos de casa') NOT NULL,
  `fechaInicio` datetime NOT NULL,
  `fechaFin` datetime NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`idReto`),
  KEY `fk_reto_comercio` (`idTienda`),
  CONSTRAINT `fk_reto_comercio` FOREIGN KEY (`idTienda`) REFERENCES `comercio` (`idTienda`),
  CONSTRAINT `chk_reto_distancia` CHECK ((`distanciaKm` > 0)),
  CONSTRAINT `chk_reto_fechas` CHECK ((`fechaFin` > `fechaInicio`))
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reto`
--

LOCK TABLES `reto` WRITE;
/*!40000 ALTER TABLE `reto` DISABLE KEYS */;
INSERT INTO `reto` VALUES (1,2,'Reto de los 5 kilómetros','Completa una caminata de 5 kilómetros para obtener una recompensa.',5.00,'Reto','2026-11-12 06:00:00','2026-11-30 23:59:59',1),(2,2,'reto de prueba','solo corre',100.00,'Lejos de casa','2026-11-28 04:00:00','2026-11-28 10:00:00',1);
/*!40000 ALTER TABLE `reto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuario`
--

DROP TABLE IF EXISTS `usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuario` (
  `idUsuario` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `passwordHash` varchar(255) NOT NULL,
  `rol` enum('comprador','comercio','administrador') NOT NULL,
  `estado` tinyint(1) NOT NULL DEFAULT '1',
  `fechaCreacion` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idUsuario`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuario`
--

LOCK TABLES `usuario` WRITE;
/*!40000 ALTER TABLE `usuario` DISABLE KEYS */;
INSERT INTO `usuario` VALUES (1,'Comercio de prueba','prueba@proxmi.com','HASH_DE_PRUEBA_NO_UTILIZABLE','comercio',1,'2026-10-24 16:43:50'),(2,'Comercio1 de prueba','comercio1.prueba@proxmi.com','$2b$12$nNTwtudQZ6D6Dw38BV9OnOcV2VTA6Mm/Y6P5l/NMnTOq15Wa7O6Cy','comercio',1,'2026-11-11 17:05:10'),(3,'Comercio2 de prueba','comercio2.prueba@proxmi.com','$2b$12$4skhofMb4pHIwUS41IVCwuoWDzn8/q3iwivf.1OTMuqU3amZ1HnRK','comercio',1,'2026-11-11 17:11:31'),(4,'Comprador1 de prueba','comprador1.prueba@proxmi.com','$2b$12$XEl5EmAfz217cz/nBB9gUeaLo.yuv3YmG6bEmlZA02IQlk8tQGGCi','comprador',1,'2026-11-11 17:16:10'),(6,'Comercio Prueba','comercio.prueba.proxmi@example.com','$2b$12$NB14rZSlAZJ5d/UspWmYauhNejOsQotYyi4W0UzomVQsRkmgofpxa','comercio',1,'2026-11-23 04:37:17'),(7,'Andres','andrescj.prueba@proxmi.com','$2b$12$CzIo7HVP.wajtNt0RUhLfOojieTtDFRNe.D9eImv7KPj96JHY8RQ6','comprador',1,'2026-11-26 08:15:09'),(8,'AndresFCJ','andres@example.com','$2b$12$HxRlMOEUnHE4KYufGRCjjOwa/WWUHQzdHX1.uXFFet3ltHs2Pq3Lu','comprador',1,'2026-11-26 08:58:25');
/*!40000 ALTER TABLE `usuario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `visita`
--

DROP TABLE IF EXISTS `visita`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `visita` (
  `idVisita` int unsigned NOT NULL AUTO_INCREMENT,
  `idComprador` int NOT NULL,
  `idTienda` int NOT NULL,
  `idProducto` int DEFAULT NULL,
  `fechaVisita` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idVisita`),
  KEY `fk_visita_comprador` (`idComprador`),
  KEY `fk_visita_tienda` (`idTienda`),
  KEY `fk_visita_producto` (`idProducto`),
  CONSTRAINT `fk_visita_comprador` FOREIGN KEY (`idComprador`) REFERENCES `comprador` (`idComprador`),
  CONSTRAINT `fk_visita_producto` FOREIGN KEY (`idProducto`) REFERENCES `producto` (`idProducto`),
  CONSTRAINT `fk_visita_tienda` FOREIGN KEY (`idTienda`) REFERENCES `comercio` (`idTienda`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `visita`
--

LOCK TABLES `visita` WRITE;
/*!40000 ALTER TABLE `visita` DISABLE KEYS */;
INSERT INTO `visita` VALUES (1,1,2,NULL,'2026-11-26 05:55:37'),(2,1,2,11,'2026-11-26 05:57:06');
/*!40000 ALTER TABLE `visita` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'proxmi_db'
--

--
-- Dumping routines for database 'proxmi_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-27 20:49:47
