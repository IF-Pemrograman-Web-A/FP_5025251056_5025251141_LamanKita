<?php 
require_once '../config/database.php';
require_once '../config/auth_helper.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);

switch($method) {
    case 'GET':
        try {
            $is_preview = isset($_GET['preview']) && $_GET['preview'] == '1';
            $admin = getAdminPayload();

            if($is_preview && !$admin){
                http_response_code(403);
                echo json_encode(["status" => "error", "code" => 403, "message" => "Mode Pratinjau hanya untuk admin"]);
                exit();
            }

            $stmtUser = $pdo->query("
                SELECT u.id, u.username, u.name, u.email, u.moto, u.location, u.logo_media_id, m.file_path AS logo_url
                FROM users u 
                LEFT JOIN media m ON u.logo_media_id = m.id
                LIMIT 1
            ");
            $profile = $stmtUser->fetch();

            $sqlSection = ($is_preview && $admin)
                ? "SELECT * FROM sections ORDER BY sort_order ASC, id ASC"
                : "SELECT * FROM sections WHERE status = 'published' ORDER BY sort_order ASC, id ASC";
            $sections = $pdo->query($sqlSection)->fetchAll();

            $sqlProject = ($is_preview && $admin)
                ? "SELECT p.*, m.file_path AS thumbnail_url FROM projects p LEFT JOIN media m ON p.thumbnail_media_id = m.id ORDER BY p.created_at DESC"
                : "SELECT p.*, m.file_path AS thumbnail_url FROM projects p LEFT JOIN media m ON p.thumbnail_media_id = m.id WHERE p.status = 'published' ORDER BY p.created_at DESC";
            $projects = $pdo->query($sqlProject)->fetchAll();

            http_response_code(200);
            echo json_encode ([
                "status" => "success",
                "code" => 200,
                "data" => [
                    "profile" => $profile,
                    "sections" => $sections,
                    "projects" => $projects
                ]
            ]);
        } catch (Exception $e){
            http_response_code(500);
            echo json_encode(["status" => "error", "code" => 500, "message" => $e->getMessage()]);
        }
        break;
    
    case 'PUT':
        $admin = requireAdmin();

        $name = trim($input['name'] ?? '');
        $moto = trim($input['moto'] ?? '');
        $location = trim($input['location'] ?? '');
        $logo_media_id = !empty($input['logo_media_id']) ? intval($input['logo_media_id']) : null;

        if(empty($name)){
            http_response_code(400);
            echo json_encode(["status" => "error", "code" => 400, "message" => "Nama Wajib Diisi"]);
            exit();
        }

        try {
            $stmt = $pdo->prepare("UPDATE users SET name=?, moto=?, location=?, logo_media_id=? WHERE id = ?");
            $stmt->execute([$name, $moto, $location, $logo_media_id, $admin->id]);

            http_response_code(200);
            echo json_encode(["status" => "success", "code" => 200, "message" => "Profil Berhasil diperbarui"]);
        } catch (Exception $e){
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