-- MySQL dump 10.13  Distrib 9.7.4, for Linux (x86_64)
--
-- Host: localhost    Database: school_db
-- ------------------------------------------------------
-- Server version	9.7.4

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
-- Table structure for table `Assignments`
--

DROP TABLE IF EXISTS `Assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Assignments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `subject_id` bigint NOT NULL,
  `teacher_id` bigint NOT NULL,
  `due_date` datetime NOT NULL,
  `actions` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `Assignments_subjects_subject_name_fk` (`subject_id`),
  KEY `Assignments_teachers_first_name_fk` (`teacher_id`),
  CONSTRAINT `Assignments_subjects_subject_name_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  CONSTRAINT `Assignments_teachers_first_name_fk` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Assignments`
--

LOCK TABLES `Assignments` WRITE;
/*!40000 ALTER TABLE `Assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `Assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assignments`
--

DROP TABLE IF EXISTS `assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assignments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `actions` varchar(255) NOT NULL,
  `due_date` datetime(6) NOT NULL,
  `subject_id` bigint NOT NULL,
  `teacher_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKmd9krpotkeiujbef6ren2yvq5` (`subject_id`),
  KEY `FKthsv5nybgtij6aybrhfb6n6of` (`teacher_id`),
  CONSTRAINT `FKmd9krpotkeiujbef6ren2yvq5` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  CONSTRAINT `FKthsv5nybgtij6aybrhfb6n6of` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assignments`
--

LOCK TABLES `assignments` WRITE;
/*!40000 ALTER TABLE `assignments` DISABLE KEYS */;
/*!40000 ALTER TABLE `assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendances`
--

DROP TABLE IF EXISTS `attendances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendances` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `subject_id` bigint NOT NULL,
  `date` date NOT NULL,
  `status` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `attendances_students_id_fk` (`student_id`),
  KEY `attendances_subjects_id_fk` (`subject_id`),
  CONSTRAINT `attendances_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `attendances_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendances`
--

LOCK TABLES `attendances` WRITE;
/*!40000 ALTER TABLE `attendances` DISABLE KEYS */;
/*!40000 ALTER TABLE `attendances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `members` int DEFAULT NULL,
  `teacher_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `departments_teachers_id_fk` (`teacher_id`),
  CONSTRAINT `departments_teachers_id_fk` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enrollments`
--

DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `date_issued` date NOT NULL,
  `student_id` bigint NOT NULL,
  `subject_id` bigint NOT NULL,
  `academic_year` varchar(255) NOT NULL,
  `form` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `enrollments_students_id__fk` (`student_id`),
  KEY `enrollments_subjects_id_fk` (`subject_id`),
  CONSTRAINT `enrollments_students_id__fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `enrollments_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enrollments`
--

LOCK TABLES `enrollments` WRITE;
/*!40000 ALTER TABLE `enrollments` DISABLE KEYS */;
/*!40000 ALTER TABLE `enrollments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `comments` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exams`
--

DROP TABLE IF EXISTS `exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exams` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `subject_id` bigint NOT NULL,
  `exam_date` date NOT NULL,
  `decision` varchar(255) DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `post_pone` varchar(255) DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `subject_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `exams_subjects_id_fk` (`subject_id`),
  CONSTRAINT `exams_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exams`
--

LOCK TABLES `exams` WRITE;
/*!40000 ALTER TABLE `exams` DISABLE KEYS */;
/*!40000 ALTER TABLE `exams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `flyway_schema_history`
--

DROP TABLE IF EXISTS `flyway_schema_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `flyway_schema_history` (
  `installed_rank` int NOT NULL,
  `version` varchar(50) DEFAULT NULL,
  `description` varchar(200) NOT NULL,
  `type` varchar(20) NOT NULL,
  `script` varchar(1000) NOT NULL,
  `checksum` int DEFAULT NULL,
  `installed_by` varchar(100) NOT NULL,
  `installed_on` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `execution_time` int NOT NULL,
  `success` tinyint(1) NOT NULL,
  PRIMARY KEY (`installed_rank`),
  KEY `flyway_schema_history_s_idx` (`success`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `flyway_schema_history`
--

LOCK TABLES `flyway_schema_history` WRITE;
/*!40000 ALTER TABLE `flyway_schema_history` DISABLE KEYS */;
INSERT INTO `flyway_schema_history` VALUES (1,'1','initial migration','SQL','V1__initial_migration.sql',-458054558,'school_app','2026-12-01 15:36:46',3024,1),(2,'2','add students table','SQL','V2__add_students_table.sql',1105813432,'school_app','2026-12-01 15:36:51',4730,1),(3,'3','add column student id','SQL','V3__add_column_student_id.sql',1573702557,'school_app','2026-12-01 15:36:53',1493,1),(4,'4','add last name and first name to user','SQL','V4__add_last_name_and_first_name_to_user.sql',183955291,'school_app','2026-12-01 15:36:56',2897,1),(5,'5','add role to students.ql','SQL','V5__add_role_to_students.ql.sql',-1740143840,'school_app','2026-12-01 15:36:58',2034,1),(6,'6','add username column to students','SQL','V6__add_username_column_to_students.sql',347591206,'school_app','2026-12-01 15:37:00',1359,1),(7,'7','add attendance table','SQL','V7__add_attendance_table.sql',-883676197,'school_app','2026-12-01 15:37:06',5632,1),(8,'8','change column from type to decision','SQL','V8__change_column_from_type_to_decision.sql',1290324168,'school_app','2026-12-01 15:37:07',1556,1),(9,'9','delete column type from exams','SQL','V9__delete_column_type_from_exams.sql',-1293987005,'school_app','2026-12-01 15:37:09',1509,1),(10,'10','changes to student','SQL','V10__changes_to_student.sql',1405898696,'school_app','2026-12-01 15:37:14',4797,1),(11,'11','add student id to users table','SQL','V11__add_student_id_to_users_table.sql',-1423489497,'school_app','2026-12-01 15:37:16',1871,1),(12,'13','add default value','SQL','V13__add_default_value.sql',-22128729,'school_app','2026-12-01 15:37:17',224,1),(13,'14','add student id','SQL','V14__add_student_id.sql',1328207878,'school_app','2026-12-01 15:37:18',1500,1),(14,'15','add teacher id','SQL','V15__add_teacher_id.sql',-1673600744,'school_app','2026-12-01 15:37:20',1732,1),(15,'16','add foreign key constraint to users','SQL','V16__add_foreign_key_constraint_to_users.sql',1634902803,'school_app','2026-12-01 15:37:23',2544,1),(16,'17','add default value','SQL','V17__add_default_value.sql',-1388792142,'school_app','2026-12-01 15:37:23',226,1),(17,'18','add foreign key','SQL','V18__add_foreign_key.sql',-970211941,'school_app','2026-12-01 15:37:28',4265,1),(18,'19','drop foreign key','SQL','V19__drop_foreign_key.sql',-32688328,'school_app','2026-12-01 15:37:29',950,1),(19,'20','remove foreign key on teachers','SQL','V20__remove_foreign_key_on_teachers.sql',-916329785,'school_app','2026-12-01 15:37:29',273,1),(20,'21','drop the column student id and teacher id','SQL','V21__drop_the_column_student_id_and_teacher_id.sql',-1298833083,'school_app','2026-12-01 15:37:33',3643,1),(21,'22','drop student id column from students','SQL','V22__drop_student_id_column_from_students.sql',-51270930,'school_app','2026-12-01 15:37:35',2068,1),(22,'23','add columns to teacher table','SQL','V23__add_columns_to_teacher_table.sql',1183318119,'school_app','2026-12-01 15:37:46',10554,1),(23,'24','add role column to teacher','SQL','V24__add_role_column_to_teacher.sql',1563124738,'school_app','2026-12-01 15:37:48',1385,1),(24,'25','add all column to exams','SQL','V25__add_all_column_to_exams.sql',1709205905,'school_app','2026-12-01 15:37:53',4951,1),(25,'26','add lecture table','SQL','V26__add_lecture_table.sql',-533147263,'school_app','2026-12-01 15:37:56',2593,1),(26,'27','add subject name column','SQL','V27__add_subject_name_column.sql',87362536,'school_app','2026-12-01 15:37:57',1496,1),(27,'28','add school fees table','SQL','V28__add_school_fees_table.sql',492094665,'school_app','2026-12-01 15:37:58',840,1),(28,'29','add column payment date to school fees table','SQL','V29__add_column_payment_date_to_school_fees_table.sql',1729744554,'school_app','2026-12-01 15:38:01',2189,1),(29,'30','add payment history table','SQL','V30__add_payment_history_table.sql',-2139207914,'school_app','2026-12-01 15:38:02',809,1),(30,'31','add assignments table','SQL','V31__add_assignments_table.sql',-993901739,'school_app','2026-12-01 15:38:03',776,1),(31,'32','add table events','SQL','V32__add_table_events.sql',-1983084147,'school_app','2026-12-01 15:38:04',662,1),(32,'33','modify table events','SQL','V33__modify_table_events.sql',-1556151579,'school_app','2026-12-01 15:38:08',3701,1),(33,'34','remove lectures column','SQL','V34__remove_lectures_column.sql',-1786871711,'school_app','2026-12-01 15:38:09',1494,1),(34,'35','add column password to students','SQL','V35__add_column_password_to_students.sql',622291296,'school_app','2026-12-01 15:38:11',1755,1),(35,'36','add role column to principal','SQL','V36__add_role_column_to_principal.sql',-1795808644,'school_app','2026-12-01 15:38:14',2648,1),(36,'37','add columns','SQL','V37__add_columns.sql',1374795762,'school_app','2026-12-01 15:38:21',6189,1),(37,'38','add mapping','SQL','V38__add_mapping.sql',-532367375,'school_app','2026-12-01 15:38:26',5149,1),(38,'39','add department id teachers','SQL','V39__add_department_id_teachers.sql',2055614683,'school_app','2026-12-01 15:38:27',602,1),(39,'40','adding the account status column','SQL','V40__adding_the_account_status_column.sql',1055011599,'school_app','2026-12-03 09:04:50',25,0);
/*!40000 ALTER TABLE `flyway_schema_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lectures`
--

DROP TABLE IF EXISTS `lectures`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lectures` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `subject_name` varchar(255) DEFAULT NULL,
  `teacher_name` varchar(255) DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `teacher_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_LECTURES_ON_TEACHER` (`teacher_id`),
  CONSTRAINT `FK_LECTURES_ON_TEACHER` FOREIGN KEY (`teacher_id`) REFERENCES `teachers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lectures`
--

LOCK TABLES `lectures` WRITE;
/*!40000 ALTER TABLE `lectures` DISABLE KEYS */;
/*!40000 ALTER TABLE `lectures` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payment_history`
--

DROP TABLE IF EXISTS `payment_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payment_history` (
  `id` bigint NOT NULL,
  `balance` double NOT NULL,
  `amount_paid` double NOT NULL,
  `payment_date` datetime NOT NULL,
  `student_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `payment_history_students_id_fk` (`student_id`),
  CONSTRAINT `payment_history_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payment_history`
--

LOCK TABLES `payment_history` WRITE;
/*!40000 ALTER TABLE `payment_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `payment_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `principal`
--

DROP TABLE IF EXISTS `principal`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `principal` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `office_location` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `student_id` bigint DEFAULT NULL,
  `role` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `FKlqyb1s5japdaag6per3lw56g3` (`student_id`),
  CONSTRAINT `FKlqyb1s5japdaag6per3lw56g3` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`),
  CONSTRAINT `principal_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `principal`
--

LOCK TABLES `principal` WRITE;
/*!40000 ALTER TABLE `principal` DISABLE KEYS */;
/*!40000 ALTER TABLE `principal` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `results`
--

DROP TABLE IF EXISTS `results`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `results` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_id` bigint NOT NULL,
  `exam_id` bigint NOT NULL,
  `marks` varchar(255) NOT NULL,
  `grade` varchar(255) NOT NULL,
  `status` text NOT NULL,
  PRIMARY KEY (`id`),
  KEY `results_exams_id_fk` (`exam_id`),
  KEY `results_students_id_fk` (`student_id`),
  CONSTRAINT `results_exams_id_fk` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`),
  CONSTRAINT `results_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `results`
--

LOCK TABLES `results` WRITE;
/*!40000 ALTER TABLE `results` DISABLE KEYS */;
/*!40000 ALTER TABLE `results` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `school_fees`
--

DROP TABLE IF EXISTS `school_fees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `school_fees` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `balance` double NOT NULL,
  `history` varchar(255) NOT NULL,
  `amount_paid` double NOT NULL,
  `amount_due` double NOT NULL,
  `student_id` bigint NOT NULL,
  `payment_date` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `school_fees_students_id_fk` (`student_id`),
  CONSTRAINT `school_fees_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `school_fees`
--

LOCK TABLES `school_fees` WRITE;
/*!40000 ALTER TABLE `school_fees` DISABLE KEYS */;
/*!40000 ALTER TABLE `school_fees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `registration_number` varchar(255) DEFAULT NULL,
  `grade` varchar(255) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` varchar(255) DEFAULT NULL,
  `parent_contact` varchar(255) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `role` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `registration_number` (`registration_number`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,'STU100','5','2026-09-12','Male','0782105684',1,'rusamubezel@gmail.com','Bezel Anopa','Rusamu','STUDENT','Bezy',NULL);
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subjects` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `subject_name` varchar(255) NOT NULL,
  `department_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `subjects_departments_id_fk` (`department_id`),
  CONSTRAINT `subjects_departments_id_fk` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teachers`
--

DROP TABLE IF EXISTS `teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teachers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `subject` varchar(255) DEFAULT NULL,
  `qualification` varchar(255) DEFAULT NULL,
  `department` varchar(100) NOT NULL,
  `hire_date` date DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `role` enum('PRINCIPAL','STUDENT','TEACHER') DEFAULT NULL,
  `department_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `FKrgr03njnvpwuktc0mntf8t6o0` (`department_id`),
  CONSTRAINT `FKrgr03njnvpwuktc0mntf8t6o0` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
  CONSTRAINT `teachers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teachers`
--

LOCK TABLES `teachers` WRITE;
/*!40000 ALTER TABLE `teachers` DISABLE KEYS */;
/*!40000 ALTER TABLE `teachers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `account_status` enum('ACTIVE','PENDING','REJECTED') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  CONSTRAINT `users_chk_1` CHECK ((`role` in (_utf8mb4'STUDENT',_utf8mb4'TEACHER',_utf8mb4'PRINCIPAL')))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Bezy','rusamubezel@gmail.com','$2a$10$vGAVPWRJFjTyrRyjsKV39eS3X7AotvglEFZEpC1Q61BvvtEglCcmu','STUDENT','Bezel Anopa','Rusamu','ACTIVE');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-03 11:27:02
