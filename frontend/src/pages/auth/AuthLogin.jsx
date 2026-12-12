import api from '../../services/api';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login() {
    const navigate = useNavigate();
    const showPassword = () => {
        const passwordInput = document.getElementById('password');
        const showPassButton = document.getElementById('showpass');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            showPassButton.textContent = 'H';
        } else {
            passwordInput.type = 'password';
            showPassButton.textContent = 'S';
        }
    };

    const [form, setForm] = useState({
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('')
    const [errors , setErrors] = useState();
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.get('/sanctum/csrf-cookie');
            const response = await api.post('/api/login', form);
            api.setToken(response.data.token);
            setMessage(response.data.message);
            if (response.data.needs_verification) {
                navigate(`/auth/otp?email=${encodeURIComponent(form.email)}`);
            } else {
                navigate('/');
            }
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors);
            }
            return setMessage('Login Failed');
        }
    };

    return (
        <div>
            <h1>Login</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">Email:</label>
                    <input
                        type="email"
                        id="email"
                        name="email"

                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                    <div className="error">
                        <span>{errors && errors.email?.[0]}</span>
                    </div>
                </div>
                <div>
                    <label htmlFor="password">Password:</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />
                    <button type="button" id="showpass" onClick={showPassword}>
                        S
                    </button>
                    <div className="error">
                        <span>{errors && errors.password?.[0]}</span>
                    </div>
                </div>
                <div>Reset password? <Link to='/auth/reset'>Reset</Link></div>
                <button type="submit">Login</button>
            </form>
            {message && <p>{message}</p>}
        </div>

        
    );
}

export default Login;
