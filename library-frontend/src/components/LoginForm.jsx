import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { LOGIN } from '../queries.js';

const LoginForm = ({ show, setToken, setPage }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState(null);

    const [login] = useMutation(LOGIN, {
        onCompleted: (data) => {
            const token = data.login.value;
            setToken(token);
            localStorage.setItem('library-user-token', token);
            setUsername('');
            setPassword('');
            setPage('authors');
            setErrorMessage(null);
        },
        onError: (error) => {
            setErrorMessage('login failed');
        },
    });

    if (!show) {
        return null;
    }

    const submit = async (event) => {
        event.preventDefault();
        await login({ variables: { username, password } });
    };

    return (
        <div>
            <h2>Login</h2>
            {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
            <form onSubmit={submit}>
                <div>
                    <label>
                    username
                    <input
                        value={username}
                        onChange={({ target }) => setUsername(target.value)}
                        />
                    </label>
                </div>
                <div>
                    <label>
                    password
                    <input
                        type="password"
                        value={password}
                        onChange={({ target }) => setPassword(target.value)}
                        />
                    </label>
                </div>
                <button type="submit">login</button>
            </form>
        </div>
    );
}

export default LoginForm;