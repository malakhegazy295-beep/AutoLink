<?php
session_start();
header('Content-Type: application/json');

function out($data, $code = 200) { http_response_code($code); echo json_encode($data); exit; }
function run($sql, $args = []) { global $pdo; $s = $pdo->prepare($sql); $s->execute($args); return $s; }
function need($role) { if (($_SESSION['role'] ?? '') !== $role) out(['error' => 'Not allowed'], 403); return $_SESSION['id']; }

if (strpos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) out(['error' => 'JSON only'], 415);
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$v = fn($k) => trim((string)($in[$k] ?? ''));

try {
    require 'config/database.php';
    switch ($v('action')) {
    case 'register':
        if (!$v('name') || !filter_var($v('email'), FILTER_VALIDATE_EMAIL) || strlen($v('password')) < 8
            || !in_array($v('role'), ['owner', 'provider'])) out(['error' => 'Check your details (password: 8+)'], 400);
        run('INSERT INTO Users(Name,Email,PasswordHash,Role) VALUES(?,?,?,?)',
            [$v('name'), $v('email'), password_hash($v('password'), PASSWORD_DEFAULT), $v('role')]);
        out(['ok' => true]);
    case 'login':
        $u = run('SELECT * FROM Users WHERE Email=?', [$v('email')])->fetch(PDO::FETCH_ASSOC);
        if (!$u || !password_verify($v('password'), $u['PasswordHash'])) out(['error' => 'Wrong email or password'], 401);
        session_regenerate_id(true);
        $_SESSION['id'] = $u['UserID'];
        $_SESSION['role'] = $u['Role'];
        out(['role' => $u['Role']]);
    case 'logout':
        session_destroy();
        out(['ok' => true]);
    case 'code':
        $c = run('SELECT Description FROM DiagnosticCodes WHERE Code=?', [$v('code')])->fetchColumn();
        out(['message' => $c ? "$c. A technician should confirm this." : 'Code not found. Describe the symptoms.']);
    case 'request':
        $id = need('owner');
        if (!$v('plate') || !$v('model') || !$v('description') || !$v('location')) out(['error' => 'Fill all fields'], 400);
        $car = run('SELECT VehicleID FROM Vehicles WHERE Plate=? AND OwnerID=?', [$v('plate'), $id])->fetchColumn();
        if (!$car) $car = run('INSERT INTO Vehicles(OwnerID,Plate,Model) OUTPUT INSERTED.VehicleID VALUES(?,?,?)',
            [$id, $v('plate'), $v('model')])->fetchColumn();
        run('INSERT INTO Requests(VehicleID,Description,Location) VALUES(?,?,?)', [$car, $v('description'), $v('location')]);
        out(['ok' => true]);
    case 'list':
        if (($_SESSION['role'] ?? '') === 'owner') {
            $rows = run('SELECT r.RequestID,r.Description,r.Status,q.QuotationID,q.Price FROM Requests r
                JOIN Vehicles c ON c.VehicleID=r.VehicleID LEFT JOIN Quotations q ON q.RequestID=r.RequestID
                WHERE c.OwnerID=?', [$_SESSION['id']]);
        } else {
            $id = need('provider');
            $rows = run("SELECT r.RequestID,r.Description,r.Status,r.Location FROM Requests r
                WHERE r.Status IN('Open','Quoted') OR EXISTS(SELECT 1 FROM Bookings b JOIN Quotations q
                ON q.QuotationID=b.QuotationID WHERE b.RequestID=r.RequestID AND q.ProviderID=?)", [$id]);
        }
        out($rows->fetchAll(PDO::FETCH_ASSOC));
    case 'quote':
        $id = need('provider');
        $n = run("UPDATE Requests SET Status='Quoted' WHERE RequestID=? AND Status IN('Open','Quoted')", [$v('request')])->rowCount();
        if (!$n || (float)$v('price') <= 0) out(['error' => 'Cannot quote'], 400);
        run('INSERT INTO Quotations(RequestID,ProviderID,Price) VALUES(?,?,?)', [$v('request'), $id, $v('price')]);
        out(['ok' => true]);
    case 'book':
        $id = need('owner');
        $pdo->beginTransaction();
        $n = run("UPDATE r SET Status='Booked' FROM Requests r JOIN Vehicles c ON c.VehicleID=r.VehicleID
            JOIN Quotations q ON q.RequestID=r.RequestID
            WHERE q.QuotationID=? AND c.OwnerID=? AND r.Status='Quoted'", [$v('quotation'), $id])->rowCount();
        if (!$n) { $pdo->rollBack(); out(['error' => 'Cannot book'], 400); }
        run('INSERT INTO Bookings(RequestID,QuotationID) SELECT RequestID,QuotationID FROM Quotations WHERE QuotationID=?', [$v('quotation')]);
        $pdo->commit();
        out(['ok' => true]);
    case 'advance':
        $id = need('provider');
        run("UPDATE r SET Status=CASE r.Status WHEN 'Booked' THEN 'In Progress' ELSE 'Completed' END
            FROM Requests r JOIN Bookings b ON b.RequestID=r.RequestID JOIN Quotations q ON q.QuotationID=b.QuotationID
            WHERE r.RequestID=? AND q.ProviderID=? AND r.Status IN('Booked','In Progress')", [$v('request'), $id]);
        out(['ok' => true]);
    case 'review':
        $id = need('owner');
        $n = run("INSERT INTO Reviews(BookingID,Rating) SELECT b.BookingID,? FROM Bookings b
            JOIN Requests r ON r.RequestID=b.RequestID JOIN Vehicles c ON c.VehicleID=r.VehicleID
            WHERE r.RequestID=? AND c.OwnerID=? AND r.Status='Completed'", [(int)$v('rating'), $v('request'), $id])->rowCount();
        if ($n) run("UPDATE Requests SET Status='Reviewed' WHERE RequestID=?", [$v('request')]);
        out(['ok' => (bool)$n]);
    default:
        out(['error' => 'Unknown action'], 404);
    }
} catch (Exception $e) {
    error_log($e->getMessage());
    out(['error' => $e->getMessage()], 500);
}
