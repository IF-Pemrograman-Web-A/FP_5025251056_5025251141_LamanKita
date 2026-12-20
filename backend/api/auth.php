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

    case 'PUT':
        $admin = getAdminPayload();
        if(!$admin){
            http_response_code(401);
            echo json_encode(["status" => "error", "code" => 401, "message" => "Access Unauthorized: Login terlebih Dahulu"]);
            exit();
        }

        $currentPassword = $input['current_password'] ?? '';
        $newPassword = $input['new_password'] ?? '';

        if(empty($currentPassword) || empty($newPassword)){
            http_response_code(400);
            echo_json_encode(["status" => "error", "code" => 400, "message" => "Password Lama Dan Baru Wajib Diisi"]);
            exit();
        }

        if(strlen($newPassword) < 6){
            http_response_code(400);
            echo_json_encode(["status" => "error", "code" => 400, "message" => "Password Baru Harus Lebih Dari 6 Karakter"]);
            exit();
        }

        try{
            $adminId = $admin['id'] ?? $admin['data']['id'] ?? '';
            $stmt = $pdo->prepare("SELECT id, password_hash FROM users WHERE id= ? LIMIT 1");
            $stmt->execute([$adminId]);
            $user = $stmt->fetch();

            if (!$user || !password_verify($currentPassword, $user['password_hash'])) {
                http_response_code(401);
                echo json_encode(["status" => "error", "code" => 401, "message" => "Password lama salah"]);
                exit();
            }

            $hashPassword = password_hash($newPassword, PASSWORD_DEFAULT);
            $update = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id=?");
            $update->exec([$hashPassword, $user['id']]);

            http_response_code(200);
            echo_json_encode([
                "status" => "success",
                "code" => 200,
                "message" => "Berhasil Merubah Password"
            ]);
        } catch(Exception $e){
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "code" => 405, "message" => "HTTP METHOD tidak diizinkan"]);
        break;
}
?>