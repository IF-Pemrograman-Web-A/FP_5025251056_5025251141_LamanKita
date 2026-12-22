<?php
require_once '../config/database.php';
require_once '../config/auth_helper.php';

$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? intval($_GET['id']) : 0;

requireAdmin();

switch ($method) {
    case 'GET':
        try {
            $media = $pdo->query("SELECT * FROM media ORDER BY created_at DESC")->fetchAll();
            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "data" => $media]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        $upload_dir = "../uploads/";
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }

        $allowed_mimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        $usage_type    = $_POST['usage_type'] ?? 'editor';
        $alt_text      = trim($_POST['alt_text'] ?? '');
        $max_size = 5 * 1024 * 1024;

        if (!in_array($usage_type, ['logo', 'thumbnail', 'editor'])) {
            $usage_type = 'editor';
        }

        // Jalur 1: Upload via multipart/form-data ($_FILES['file'])
        if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
            $tmp_name  = $_FILES['file']['tmp_name'];
            $orig_name = basename($_FILES['file']['name']);
            $file_size = intval($_FILES['file']['size']);
            $mime_type = mime_content_type($tmp_name);

            if (!in_array($mime_type, $allowed_mimes)) {
                http_response_code(422);
                echo json_encode(["status" => "error", "code" => 422, "message" => "Format gambar harus JPG, PNG, WEBP, atau GIF"]);
                exit();
            }

            if($file_size > $max_size){
                http_response_code(400);
                echo json_encode(["status" => "error", "code" => 400, "message" => "Ukuran File Melebihi 5MB"]);
                exit();
            }

            $ext       = pathinfo($orig_name, PATHINFO_EXTENSION);
            $new_name  = $usage_type . '_' . time() . '_' . substr(md5(mt_rand()), 0, 6) . '.' . $ext;
            $file_path = 'uploads/' . $new_name;

            if (!move_uploaded_file($tmp_name, "../" . $file_path)) {
                http_response_code(500);
                echo json_encode(["status" => "error", "code" => 500, "message" => "Gagal menyimpan file gambar"]);
                exit();
            }
        } else {
            // Jalur 2: Upload via JSON base64
            $input      = json_decode(file_get_contents("php://input"), true);
            $base64_str = $input['image'] ?? '';
            $usage_type = $input['usage_type'] ?? $usage_type;
            $alt_text   = trim($input['alt_text'] ?? $alt_text);

            if (empty($base64_str) || strpos($base64_str, 'data:image') !== 0) {
                http_response_code(400);
                echo json_encode(["status" => "error", "code" => 400, "message" => "File gambar wajib dikirim"]);
                exit();
            }

            preg_match('/^data:(image\/\w+);base64,/', $base64_str, $matches);
            $mime_type = $matches[1] ?? 'image/png';
            if (!in_array($mime_type, $allowed_mimes)) {
                http_response_code(422);
                echo json_encode(["status" => "error", "code" => 422, "message" => "Format gambar tidak didukung"]);
                exit();
            }

            $ext       = explode('/', $mime_type)[1];
            $raw_data  = base64_decode(substr($base64_str, strpos($base64_str, ',') + 1));
            $file_size = strlen($raw_data);
            $orig_name = $usage_type . '.' . $ext;
            $new_name  = $usage_type . '_' . time() . '_' . substr(md5(mt_rand()), 0, 6) . '.' . $ext;
            $file_path = 'uploads/' . $new_name;

            file_put_contents("../" . $file_path, $raw_data);
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO media (file_name, file_path, mime_type, usage_type, file_size, alt_text)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$orig_name, $file_path, $mime_type, $usage_type, $file_size, $alt_text]);

            http_response_code(201);
            echo json_encode([
                "status"  => "success",
                "code"    => 201,
                "message" => "Gambar berhasil diunggah",
                "data"    => [
                    "id"        => $pdo->lastInsertId(),
                    "file_path" => $file_path,
                    "mime_type" => $mime_type
                ]
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID media tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("SELECT * FROM media WHERE id = ?");
            $stmt->execute([$id]);
            $media = $stmt->fetch();

            if (!$media) {
                http_response_code(404);
                echo json_encode(["status" => "error", "code" => 404, "message" => "Media tidak ditemukan"]);
                exit();
            }

            if (file_exists("../" . $media['file_path'])) {
                unlink("../" . $media['file_path']);
            }

            $del = $pdo->prepare("DELETE FROM media WHERE id = ?");
            $del->execute([$id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Media berhasil dihapus"]);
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