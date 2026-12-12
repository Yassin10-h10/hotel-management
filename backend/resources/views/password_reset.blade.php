<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <div class="d-flex flex-column gap-4 p-4 justify-content-center align-items-center bg-dark text-light">
        <h1>
            HOTEL OUYY
        </h1>
        <h2>Reset your password</h2>
        <p>Click the link below to reset your password:</p>
        <p><a href="{{ $resetUrl }}" class='btn bg-primary text-light px-3 py-2 rounded-2'>Reset Password</a></p>
        <p>If you did not request this, you can ignore this email.</p>

    </div>
    
</body>
</html>