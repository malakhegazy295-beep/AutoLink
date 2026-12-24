<?php
$pdo = new PDO("sqlsrv:Server=localhost\\SQLEXPRESS;Database=AutoLinkDB;TrustServerCertificate=yes");
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);