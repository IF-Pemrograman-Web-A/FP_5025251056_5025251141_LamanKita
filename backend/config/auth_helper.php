<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function getJwtConfig(){
    return [
        'secret' => $_ENV['JWT_SECRET'],
        'cookie' => 'admin_jwt_token'
    ];
}

function getAdminPayLoad(){
    $cfg = getJwtConfig();

    if(!isset($_COOKIE[$cfg['cookie']])) {
        return null;
    }

    try {
        $decoded = JWT::decode($_COOKIE[$cfg['cookie']], new Key($cfg['secret'], 'HS256'));
        return $decoded->data;
    } catch(Exception $e)
    {
        return null;
    }
}

function requireAdmin()
{
    $admin=getAdminPayLoad();
    if(!$admin){
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "code" => 401,
            "message" => "Akses Ditolak: Silahkan Login sebagai Admin"
        ]);
        exit();
    }
    return $admin;
}
?>