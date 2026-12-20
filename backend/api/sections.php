<?php
require_once '../config/database.php';
require_once '../config/auth_helper.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);
$id     = isset($_GET['id']) ? intval($_GET['id']) : 0;

$admin = requireAdmin();

switch ($method) {
    case 'GET':
        try {
            if ($id > 0) {
                $stmt = $pdo->prepare("SELECT * FROM sections WHERE id = ?");
                $stmt->execute([$id]);
                $section = $stmt->fetch();

                if (!$section) {
                    http_response_code(404);
                    echo json_encode(["status" => "error", "code" => 404, "message" => "Section tidak ditemukan"]);
                    exit();
                }

                http_response_code(200);
                echo json_encode(["status" => "success", "code" => 200, "data" => $section]);
                exit();
            }

            $sections = $pdo->query("SELECT * FROM sections ORDER BY sort_order ASC, id ASC")->fetchAll();
            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "data" => $sections]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        $slug       = trim($input['slug'] ?? '');
        $title      = trim($input['title'] ?? '');
        $content    = $input['content'] ?? '';
        $sort_order = intval($input['sort_order'] ?? 0);
        $status     = $input['status'] ?? 'draft';

        if (empty($slug) || empty($title)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Slug dan Title wajib diisi"]);
            exit();
        }

        if (!in_array($status, ['draft', 'published'])) {
            http_response_code(422);
            echo json_encode(["status" => "error", "code" => 422, "message" => "Status tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("INSERT INTO sections (user_id, slug, title, content, sort_order, status) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$admin->id, $slug, $title, $content, $sort_order, $status]);

            http_response_code(201);
            echo json_encode([
                "status"  => "success",
                "code"    => 201,
                "message" => "Section berhasil ditambahkan",
                "data"    => ["id" => $pdo->lastInsertId()]
            ]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID tidak valid"]);
            exit();
        }

        $check = $pdo->prepare("SELECT id FROM sections WHERE id = ?");
        $check->execute([$id]);
        if (!$check->fetch()) {
            http_response_code(404);
            echo json_encode(["status" => "error", "code" => 404, "message" => "Section tidak ditemukan"]);
            exit();
        }

        $slug       = trim($input['slug'] ?? '');
        $title      = trim($input['title'] ?? '');
        $content    = $input['content'] ?? '';
        $sort_order = intval($input['sort_order'] ?? 0);
        $status     = $input['status'] ?? 'draft';

        if (empty($slug) || empty($title) || !in_array($status, ['draft', 'published'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Data input tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("UPDATE sections SET slug = ?, title = ?, content = ?, sort_order = ?, status = ? WHERE id = ?");
            $stmt->execute([$slug, $title, $content, $sort_order, $status, $id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Section berhasil diperbarui"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'PATCH':
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID tidak valid"]);
            exit();
        }

        try {
            if (isset($input['status']) && in_array($input['status'], ['draft', 'published'])) {
                $stmt = $pdo->prepare("UPDATE sections SET status = ? WHERE id = ?");
                $stmt->execute([$input['status'], $id]);
            } elseif (isset($input['sort_order'])) {
                $stmt = $pdo->prepare("UPDATE sections SET sort_order = ? WHERE id = ?");
                $stmt->execute([intval($input['sort_order']), $id]);
            } else {
                http_response_code(400);
                echo json_encode(["status" => "error", "code" => 400, "message" => "Field PATCH tidak valid"]);
                exit();
            }

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Section berhasil di-update sebagian"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("DELETE FROM sections WHERE id = ?");
            $stmt->execute([$id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Section berhasil dihapus"]);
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
