<?php
session_start();
header('Content-Type: application/json');
function out($d, $c = 200) { http_response_code($c); echo json_encode($d); exit; }
function run($sql, $a = []) { global $pdo; $s = $pdo->prepare($sql); $s->execute($a); return $s; }
if (strpos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) out(['error' => 'errBad'], 415);
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$action = $in['action'] ?? '';
try {
    require 'config/database.php';
    run("IF OBJECT_ID('AppRequests') IS NULL CREATE TABLE AppRequests(ID BIGINT PRIMARY KEY, Data NVARCHAR(MAX) NOT NULL)");

    if ($action === 'register' || $action === 'login') {
        $email = strtolower(trim($in['email'] ?? ''));
        $pass = (string)($in['password'] ?? '');
        $u = run('SELECT * FROM Users WHERE Email=?', [$email])->fetch(PDO::FETCH_ASSOC);
        if ($action === 'register') {
            $name = trim($in['name'] ?? '');
            if ($u) out(['error' => 'errUsed'], 400);
            if (!$name) out(['error' => 'errName'], 400);
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(['error' => 'errEmail'], 400);
            if (strlen($pass) < 8) out(['error' => 'errPass'], 400);
            $role = ($in['role'] ?? '') === 'mechanic' ? 'provider' : 'owner';
            run('INSERT INTO Users(Name,Email,PasswordHash,Role) VALUES(?,?,?,?)', [$name, $email, password_hash($pass, PASSWORD_DEFAULT), $role]);
            $u = ['Name' => $name, 'Role' => $role];
        } elseif (!$u || !password_verify($pass, $u['PasswordHash'])) {
            out(['error' => 'errBad'], 401);
        }
        session_regenerate_id(true);
        $_SESSION['email'] = $email;
        $_SESSION['role'] = $u['Role'];
        out(['email' => $email, 'name' => $u['Name'], 'role' => $u['Role'] === 'provider' ? 'mechanic' : 'owner']);
    }
    if ($action === 'logout') { session_destroy(); out(['ok' => true]); }

    $me = $_SESSION['email'] ?? null;
    if (!$me) out(['error' => 'login'], 401);
    $owner = $_SESSION['role'] === 'owner';

    if ($action === 'save') {
        foreach ($in['requests'] ?? [] as $r) {
            $old = run('SELECT Data FROM AppRequests WHERE ID=?', [$r['id']])->fetchColumn();
            if ($old) {
                $o = json_decode($old, true);
                if ($owner && $o['owner'] !== $me) continue;
                $r['owner'] = $o['owner'];
                run('UPDATE AppRequests SET Data=? WHERE ID=?', [json_encode($r), $r['id']]);
            } elseif ($owner && ($r['owner'] ?? '') === $me) {
                run('INSERT INTO AppRequests(ID,Data) VALUES(?,?)', [$r['id'], json_encode($r)]);
            }
        }
        out(['ok' => true]);
    }
    $requests = [];
    foreach (run('SELECT Data FROM AppRequests ORDER BY ID DESC')->fetchAll(PDO::FETCH_COLUMN) as $json) {
        $r = json_decode($json, true);
        if ($owner && $r['owner'] !== $me) $r = array_intersect_key($r, array_flip(['id', 'chosen', 'rating', 'status']));
        $requests[] = $r;
    }
    $users = [];
    foreach (run("SELECT Name,Email FROM Users WHERE Role='provider'")->fetchAll(PDO::FETCH_ASSOC) as $p)
        $users[$p['Email']] = ['name' => $p['Name'], 'role' => 'mechanic'];
    out(['requests' => $requests, 'users' => (object)$users]);
} catch (Exception $e) {
    error_log($e->getMessage());
    out(['error' => 'errBad'], 500);
}
