import LoginForm from './login-form';
import './login.css';

export const metadata = {
  title: 'Iniciar sesión — gustagoat.ia',
};

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <div className="ambient a1" />
      <div className="ambient a2" />
      <LoginForm />
    </main>
  );
}
