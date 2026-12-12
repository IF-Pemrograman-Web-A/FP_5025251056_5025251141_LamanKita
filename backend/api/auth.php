<?php
require_once '../config/database.php';
require_once '../config/auth_helper.php';

use Firebase\JWT\JWT;

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);
$cfg    = getJwtConfig();

switch ($method) {
    case 'GET':
        $admin = getAdminPayload();
        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "code"   => 200,
            "data"   => [
                "logged_in" => $admin !== null,
                "admin"     => $admin
            ]
        ]);
        break;

    case 'POST':
        $username = trim($input['username'] ?? '');
        $password = $input['password'] ?? '';

        if (empty($username) || empty($password)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Username dan password wajib diisi"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1");
            $stmt->execute([$username, $username]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($password, $user['password_hash'])) {
                http_response_code(401);
                echo json_encode(["status" => "error", "code" => 401, "message" => "Username atau password salah"]);
                exit();
            }

            $payload = [
                "iat"  => time(),
                "exp"  => time() + (86400 * 7),
                "data" => [
                    "id"       => $user['id'],
                    "username" => $user['username'],
                    "name"     => $user['name']
                ]
            ];

            $jwt = JWT::encode($payload, $cfg['secret'], 'HS256');
            setcookie($cfg['cookie'], $jwt, time() + (86400 * 7), "/", "", false, true);

            http_response_code(200);
            echo json_encode([
                "status"  => "success",
                "code"    => 200,
                "message" => "Login berhasil",
                "data"    => $payload['data']
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        setcookie($cfg['cookie'], "", time() - 3600, "/", "", false, true);
        http_response_code(200);
        echo json_encode(["status" => "success", "code" => 200, "message" => "Logout berhasil"]);
        break;

    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "code" => 405, "message" => "HTTP METHOD tidak diizinkan"]);
        break;
}
?>