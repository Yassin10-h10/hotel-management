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
        <h2>Verify your email</h2>
        <h3>Your OTP</h3>
        <h1>{{ $otp }}</h1>
        <p>Click the link below to verify your email:</p>
        <p><a href="{{ $verifyUrl }}" class='btn bg-primary text-light px-3 py-2 rounded-2'>Verify</a></p>
        <p>If you did not request this, you can ignore this email.</p>

    </div>
    
</body>
</html>