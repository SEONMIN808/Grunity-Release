CREATE DATABASE  IF NOT EXISTS `grunity` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `grunity`;
-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: grunity
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bodyinfo`
--

DROP TABLE IF EXISTS `bodyinfo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bodyinfo` (
  `BIFnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `BIFheight` float NOT NULL,
  `BIFweight` float NOT NULL,
  `BIFage` int DEFAULT NULL,
  `BIFgender` enum('M','F') NOT NULL,
  `BIFupdatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`BIFnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `bodyinfo_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `donaterecord`
--

DROP TABLE IF EXISTS `donaterecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `donaterecord` (
  `DNRnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `DNRpoints` int NOT NULL,
  `DNRorgName` varchar(100) NOT NULL,
  `DNRstatus` enum('pending','completed','failed') NOT NULL,
  `DNRdonatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`DNRnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `donaterecord_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `favorite`
--

DROP TABLE IF EXISTS `favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorite` (
  `FAVLnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `STRnum` int NOT NULL,
  `FAVfavoritedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`FAVLnum`),
  KEY `MBRnum` (`MBRnum`),
  KEY `STRnum` (`STRnum`),
  CONSTRAINT `favorite_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`),
  CONSTRAINT `favorite_ibfk_2` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=159 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `goal`
--

DROP TABLE IF EXISTS `goal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `goal` (
  `GOAnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `GOAdate` date NOT NULL DEFAULT (curdate()),
  `GOAstepGoal` int NOT NULL,
  PRIMARY KEY (`GOAnum`),
  UNIQUE KEY `UQ_Goal_Member_Date` (`MBRnum`,`GOAdate`),
  CONSTRAINT `FK_Goal_Member` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `guideline`
--

DROP TABLE IF EXISTS `guideline`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guideline` (
  `GLNnum` int NOT NULL AUTO_INCREMENT,
  `RGNnum` int NOT NULL,
  `GLNname` varchar(100) NOT NULL,
  `GLNcontent` text NOT NULL,
  PRIMARY KEY (`GLNnum`),
  KEY `RGNnum` (`RGNnum`),
  CONSTRAINT `guideline_ibfk_1` FOREIGN KEY (`RGNnum`) REFERENCES `region` (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `member`
--

DROP TABLE IF EXISTS `member`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `member` (
  `MBRnum` int NOT NULL AUTO_INCREMENT,
  `RGNnum` int NOT NULL,
  `MBRid` varchar(100) NOT NULL,
  `MBRpw` varchar(255) NOT NULL,
  `MBRsalt` varchar(100) NOT NULL,
  `MBRname` varchar(100) NOT NULL,
  `MBRemail` varchar(100) NOT NULL,
  `MBRtel` varchar(20) NOT NULL,
  `MBRaddress` varchar(255) NOT NULL,
  `MBRjoinDate` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `MBRlastLogin` datetime DEFAULT NULL,
  `MBRupdatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `MBRreceiveNotification` tinyint(1) NOT NULL DEFAULT '1',
  `MBRaccountStatus` enum('ACTIVE','INACTIVE','DELETED') NOT NULL,
  PRIMARY KEY (`MBRnum`),
  UNIQUE KEY `MBRid` (`MBRid`),
  UNIQUE KEY `MBRemail` (`MBRemail`),
  KEY `RGNnum` (`RGNnum`),
  CONSTRAINT `member_ibfk_1` FOREIGN KEY (`RGNnum`) REFERENCES `region` (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `pointhistory`
--

DROP TABLE IF EXISTS `pointhistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pointhistory` (
  `PHTnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `SRRnum` int DEFAULT NULL,
  `RFRnum` int DEFAULT NULL,
  `DNRnum` int DEFAULT NULL,
  `PHTtype` enum('accrue','use','refund','donate') NOT NULL,
  `PHTpoints` int NOT NULL,
  `PHTbalanceAfter` int NOT NULL,
  `PHTdate` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`PHTnum`),
  KEY `MBRnum` (`MBRnum`),
  KEY `SRRnum` (`SRRnum`),
  KEY `RFRnum` (`RFRnum`),
  KEY `DNRnum` (`DNRnum`),
  CONSTRAINT `pointhistory_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`),
  CONSTRAINT `pointhistory_ibfk_2` FOREIGN KEY (`SRRnum`) REFERENCES `steprewardrecord` (`SRRnum`),
  CONSTRAINT `pointhistory_ibfk_3` FOREIGN KEY (`RFRnum`) REFERENCES `refundrecord` (`RFRnum`),
  CONSTRAINT `pointhistory_ibfk_4` FOREIGN KEY (`DNRnum`) REFERENCES `donaterecord` (`DNRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=94 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `pointwallet`
--

DROP TABLE IF EXISTS `pointwallet`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pointwallet` (
  `PWLnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `PWLpoints` int NOT NULL DEFAULT '0',
  `PWLupdatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`PWLnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `pointwallet_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `recyclealarm`
--

DROP TABLE IF EXISTS `recyclealarm`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recyclealarm` (
  `RALnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `RSCnum` int NOT NULL,
  `RALsentAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `RALstatus` enum('sent','failed') NOT NULL,
  PRIMARY KEY (`RALnum`),
  KEY `MBRnum` (`MBRnum`),
  KEY `RSCnum` (`RSCnum`),
  CONSTRAINT `recyclealarm_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`),
  CONSTRAINT `recyclealarm_ibfk_2` FOREIGN KEY (`RSCnum`) REFERENCES `regionschedule` (`RSCnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `recyclespot`
--

DROP TABLE IF EXISTS `recyclespot`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recyclespot` (
  `RCSnum` int NOT NULL AUTO_INCREMENT,
  `RGNnum` int NOT NULL,
  `RCSname` varchar(100) NOT NULL,
  `RCSaddress` varchar(200) NOT NULL,
  `RCSlatitude` double NOT NULL,
  `RCSlongitude` double NOT NULL,
  `RCSdescription` text,
  PRIMARY KEY (`RCSnum`),
  KEY `RGNnum` (`RGNnum`),
  CONSTRAINT `recyclespot_ibfk_1` FOREIGN KEY (`RGNnum`) REFERENCES `region` (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `refundrecord`
--

DROP TABLE IF EXISTS `refundrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refundrecord` (
  `RFRnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `RFRpoints` int NOT NULL,
  `RFRrefundAmount` int NOT NULL,
  `RFRstatus` enum('pending','completed','failed') NOT NULL,
  `RFRrequestedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`RFRnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `refundrecord_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `region`
--

DROP TABLE IF EXISTS `region`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `region` (
  `RGNnum` int NOT NULL AUTO_INCREMENT,
  `RGNname` varchar(100) NOT NULL,
  `RGNparentRegion` varchar(100) NOT NULL,
  PRIMARY KEY (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `regionschedule`
--

DROP TABLE IF EXISTS `regionschedule`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `regionschedule` (
  `RSCnum` int NOT NULL AUTO_INCREMENT,
  `RGNnum` int NOT NULL,
  `RSCname` varchar(100) NOT NULL,
  `RSCdisposalDate` date NOT NULL,
  PRIMARY KEY (`RSCnum`),
  KEY `RGNnum` (`RGNnum`),
  CONSTRAINT `regionschedule_ibfk_1` FOREIGN KEY (`RGNnum`) REFERENCES `region` (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `reusespec`
--

DROP TABLE IF EXISTS `reusespec`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reusespec` (
  `RSPnum` int NOT NULL AUTO_INCREMENT,
  `STRnum` int NOT NULL,
  `RSDnum` int NOT NULL,
  `RSPdescription` text,
  PRIMARY KEY (`RSPnum`),
  KEY `STRnum` (`STRnum`),
  KEY `RSDnum` (`RSDnum`),
  CONSTRAINT `reusespec_ibfk_1` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`),
  CONSTRAINT `reusespec_ibfk_2` FOREIGN KEY (`RSDnum`) REFERENCES `reusestandard` (`RSDnum`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `reusestandard`
--

DROP TABLE IF EXISTS `reusestandard`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reusestandard` (
  `RSDnum` int NOT NULL AUTO_INCREMENT,
  `RSDname` varchar(100) NOT NULL,
  `RSDdescription` text,
  PRIMARY KEY (`RSDnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `steprecord`
--

DROP TABLE IF EXISTS `steprecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `steprecord` (
  `SRDnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `SRDmeasuredAt` datetime NOT NULL,
  `SRDsteps` int NOT NULL DEFAULT '0',
  `SRDdistance` float NOT NULL,
  `SRDcalories` float NOT NULL,
  `SRDcarbonReduction` float NOT NULL,
  PRIMARY KEY (`SRDnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `steprecord_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `steprewardrecord`
--

DROP TABLE IF EXISTS `steprewardrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `steprewardrecord` (
  `SRRnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `SRRdailySteps` int NOT NULL DEFAULT '0',
  `SRRrewardType` enum('goalStepsAchieved','other') NOT NULL,
  `SRRrate` float NOT NULL,
  `SRRpoints` int NOT NULL,
  `SRRupdatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`SRRnum`),
  KEY `MBRnum` (`MBRnum`),
  CONSTRAINT `steprewardrecord_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `stepstat`
--

DROP TABLE IF EXISTS `stepstat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stepstat` (
  `SSTnum` int NOT NULL AUTO_INCREMENT,
  `MBRnum` int NOT NULL,
  `SSTtype` varchar(20) NOT NULL,
  `SSTstartDate` date NOT NULL,
  `SSTendDate` date NOT NULL,
  `SSTtotalSteps` int NOT NULL,
  `SSTtotalDistance` float NOT NULL,
  `SSTtotalCalories` float NOT NULL,
  `SSTtotalCarbonReduction` float NOT NULL,
  `SSTcreatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`SSTnum`),
  UNIQUE KEY `MBRnum` (`MBRnum`,`SSTstartDate`),
  CONSTRAINT `stepstat_ibfk_1` FOREIGN KEY (`MBRnum`) REFERENCES `member` (`MBRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=163 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `store`
--

DROP TABLE IF EXISTS `store`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `store` (
  `STRnum` int NOT NULL AUTO_INCREMENT,
  `SLCnum` int NOT NULL,
  `STRname` varchar(100) NOT NULL,
  `STRaddress` varchar(255) NOT NULL,
  `STRtel` varchar(20) NOT NULL,
  `STRhours` varchar(100) DEFAULT NULL,
  `STRisReusable` tinyint(1) NOT NULL DEFAULT '0',
  `STRstatus` enum('OPEN','CLOSED','BREAKTIME') NOT NULL,
  PRIMARY KEY (`STRnum`),
  KEY `SLCnum` (`SLCnum`),
  CONSTRAINT `store_ibfk_1` FOREIGN KEY (`SLCnum`) REFERENCES `storelocation` (`SLCnum`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storecert`
--

DROP TABLE IF EXISTS `storecert`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storecert` (
  `SCTnum` int NOT NULL AUTO_INCREMENT,
  `SCTname` varchar(100) NOT NULL,
  `SCTissuer` varchar(100) NOT NULL,
  `SCTisPublic` tinyint(1) NOT NULL DEFAULT '0',
  `SCTdescription` text,
  PRIMARY KEY (`SCTnum`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storecertmap`
--

DROP TABLE IF EXISTS `storecertmap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storecertmap` (
  `STRnum` int NOT NULL,
  `SCTnum` int NOT NULL,
  PRIMARY KEY (`STRnum`,`SCTnum`),
  KEY `SCTnum` (`SCTnum`),
  CONSTRAINT `storecertmap_ibfk_1` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`),
  CONSTRAINT `storecertmap_ibfk_2` FOREIGN KEY (`SCTnum`) REFERENCES `storecert` (`SCTnum`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storeimage`
--

DROP TABLE IF EXISTS `storeimage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storeimage` (
  `SIMnum` int NOT NULL AUTO_INCREMENT,
  `STRnum` int NOT NULL,
  `SIMurl` varchar(255) NOT NULL,
  `SIMdescription` text,
  PRIMARY KEY (`SIMnum`),
  KEY `STRnum` (`STRnum`),
  CONSTRAINT `storeimage_ibfk_1` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storelocation`
--

DROP TABLE IF EXISTS `storelocation`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storelocation` (
  `SLCnum` int NOT NULL AUTO_INCREMENT,
  `SLCaddress` varchar(255) NOT NULL,
  `SLClatitude` double NOT NULL,
  `SLClongitude` double NOT NULL,
  `RGNnum` int NOT NULL,
  PRIMARY KEY (`SLCnum`),
  KEY `fk_slc_region` (`RGNnum`),
  CONSTRAINT `fk_slc_region` FOREIGN KEY (`RGNnum`) REFERENCES `region` (`RGNnum`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storemenu`
--

DROP TABLE IF EXISTS `storemenu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storemenu` (
  `SMNnum` int NOT NULL AUTO_INCREMENT,
  `STRnum` int NOT NULL,
  `SMNname` varchar(100) NOT NULL,
  `SMNprice` int NOT NULL,
  `SMNdescription` text,
  PRIMARY KEY (`SMNnum`),
  KEY `STRnum` (`STRnum`),
  CONSTRAINT `storemenu_ibfk_1` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`)
) ENGINE=InnoDB AUTO_INCREMENT=126 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storetag`
--

DROP TABLE IF EXISTS `storetag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storetag` (
  `STGnum` int NOT NULL AUTO_INCREMENT,
  `STGname` varchar(50) NOT NULL,
  PRIMARY KEY (`STGnum`),
  UNIQUE KEY `STGname` (`STGname`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `storetagmap`
--

DROP TABLE IF EXISTS `storetagmap`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `storetagmap` (
  `STRnum` int NOT NULL,
  `STGnum` int NOT NULL,
  KEY `STRnum` (`STRnum`),
  KEY `STGnum` (`STGnum`),
  CONSTRAINT `storetagmap_ibfk_1` FOREIGN KEY (`STRnum`) REFERENCES `store` (`STRnum`),
  CONSTRAINT `storetagmap_ibfk_2` FOREIGN KEY (`STGnum`) REFERENCES `storetag` (`STGnum`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `verify_posts`
--

DROP TABLE IF EXISTS `verify_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `verify_posts` (
  `VRFnum` int NOT NULL AUTO_INCREMENT,
  `category` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `author` varchar(50) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `MBRnum` int NOT NULL,
  PRIMARY KEY (`VRFnum`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25  0:46:12
