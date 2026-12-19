<?php
require_once '../config/database.php';
require_once '../config/auth_helper.php';

$method = $_SERVER['REQUEST_METHOD'];
$input  = json_decode(file_get_contents("php://input"), true);
$id     = isset($_GET['id']) ? intval($_GET['id']) : 0;

requireAdmin();

switch ($method) {
    case 'GET':
        try {
            if ($id > 0) {
                $stmt = $pdo->prepare("
                    SELECT p.*, m.file_path AS thumbnail_url
                    FROM projects p
                    LEFT JOIN media m ON p.thumbnail_media_id = m.id
                    WHERE p.id = ?
                ");
                $stmt->execute([$id]);
                $project = $stmt->fetch();

                if (!$project) {
                    http_response_code(404);
                    echo json_encode(["status" => "error", "code" => 404, "message" => "Project tidak ditemukan"]);
                    exit();
                }

                http_response_code(200);
                echo json_encode(["status" => "success", "code" => 200, "data" => $project]);
                exit();
            }

            $projects = $pdo->query("
                SELECT p.*, m.file_path AS thumbnail_url
                FROM projects p
                LEFT JOIN media m ON p.thumbnail_media_id = m.id
                ORDER BY p.created_at DESC
            ")->fetchAll();

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "data" => $projects]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        $title              = trim($input['title'] ?? '');
        $description        = $input['description'] ?? '';
        $thumbnail_media_id = !empty($input['thumbnail_media_id']) ? intval($input['thumbnail_media_id']) : null;
        $project_url        = trim($input['project_url'] ?? '');
        $status             = $input['status'] ?? 'draft';

        if (empty($title) || empty($description)) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Judul dan deskripsi project wajib diisi"]);
            exit();
        }

        if (!in_array($status, ['draft', 'published'])) {
            http_response_code(422);
            echo json_encode(["status" => "error", "code" => 422, "message" => "Status tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO projects (title, description, thumbnail_media_id, project_url, status)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([$title, $description, $thumbnail_media_id, $project_url, $status]);

            http_response_code(201);
            echo json_encode([
                "status"  => "success",
                "code"    => 201,
                "message" => "Project berhasil ditambahkan",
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

        $check = $pdo->prepare("SELECT id FROM projects WHERE id = ?");
        $check->execute([$id]);
        if (!$check->fetch()) {
            http_response_code(404);
            echo json_encode(["status" => "error", "code" => 404, "message" => "Project tidak ditemukan"]);
            exit();
        }

        $title              = trim($input['title'] ?? '');
        $description        = $input['description'] ?? '';
        $thumbnail_media_id = !empty($input['thumbnail_media_id']) ? intval($input['thumbnail_media_id']) : null;
        $project_url        = trim($input['project_url'] ?? '');
        $status             = $input['status'] ?? 'draft';

        if (empty($title) || empty($description) || !in_array($status, ['draft', 'published'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Data input tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("
                UPDATE projects
                SET title = ?, description = ?, thumbnail_media_id = ?, project_url = ?, status = ?
                WHERE id = ?
            ");
            $stmt->execute([$title, $description, $thumbnail_media_id, $project_url, $status, $id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Project berhasil diperbarui"]);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;

    case 'PATCH':
        if ($id <= 0 || !isset($input['status']) || !in_array($input['status'], ['draft', 'published'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "ID atau status tidak valid"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("UPDATE projects SET status = ? WHERE id = ?");
            $stmt->execute([$input['status'], $id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Status project diperbarui"]);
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
            $stmt = $pdo->prepare("DELETE FROM projects WHERE id = ?");
            $stmt->execute([$id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Project berhasil dihapus"]);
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