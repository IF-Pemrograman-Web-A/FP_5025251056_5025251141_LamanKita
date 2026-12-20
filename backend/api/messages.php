<?php
require_once '../config/database.php';
require_once '../config/auth_helper.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);
$id     = isset($_GET['id']) ? intval($_GET['id']) : 0;

switch ($method) {
    case 'POST':
        $sender_name  = trim($input['sender_name'] ?? '');
        $sender_email = trim($input['sender_email'] ?? '');
        $subject      = trim($input['subject'] ?? '');
        $message_body = trim($input['message_body'] ?? '');

        if (empty($sender_name) || empty($sender_email) || empty($subject) || empty($message_body)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Semua field kontak wajib diisi"]);
            exit();
        }

        if (!filter_var($sender_email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode(["status" => "error", "code" => 422, "message" => "Format email tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO messages (user_id, sender_name, sender_email, subject, message_body)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([1, $sender_name, $sender_email, $subject, $message_body]);

            http_response_code(201);
            echo json_encode(["status" => "success", "code" => 201, "message" => "Pesan berhasil dikirim"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'GET':
        requireAdmin();
        try {
            $messages = $pdo->query("SELECT * FROM messages ORDER BY created_at DESC")->fetchAll();
            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "data" => $messages]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'PATCH':
        requireAdmin();
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID pesan tidak valid"]);
            exit();
        }

        $is_read = isset($input['is_read']) ? (intval($input['is_read']) ? 1 : 0) : 1;

        try {
            $stmt = $pdo->prepare("UPDATE messages SET is_read = ? WHERE id = ?");
            $stmt->execute([$is_read, $id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Status baca pesan diperbarui"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        requireAdmin();
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID pesan tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("DELETE FROM messages WHERE id = ?");
            $stmt->execute([$id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Pesan berhasil dihapus"]);
        } catch (Exception $e) {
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
