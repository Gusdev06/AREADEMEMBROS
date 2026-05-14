'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { signIn, type AuthState } from './actions';

const initial: AuthState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="auth-submit">
      {pending ? 'Entrando…' : 'Entrar'}
    </button>
  );
}

const SUPPORT_EMAIL = 'gugomes688@hotmail.com';
const SUPPORT_WHATSAPP = '+5511943735978';
const SUPPORT_WHATSAPP_LINK = 'https://wa.me/5511943735978';

export default function LoginForm() {
  const [state, action] = useActionState(signIn, initial);
  const showSupport = !!state.error;

  return (
    <div className="auth-card">
      <div className="auth-head">
        <div className="auth-mark">G</div>
        <h1 className="auth-title">
          Área <em>privada</em>
        </h1>
        <p className="auth-sub">Acceso solo por email · sin contraseña</p>
      </div>

      <form className="auth-form" action={action}>
        <label className="auth-field">
          <span className="auth-label">Email de la compra</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="tu@email.com"
            className="auth-input"
          />
        </label>

        {state.error && <div className="auth-msg auth-msg-error">{state.error}</div>}
        {state.info && <div className="auth-msg auth-msg-info">{state.info}</div>}

        {showSupport && (
          <div className="auth-support">
            <div className="auth-support-title">¿Necesitas ayuda? Contacta a soporte</div>
            <div className="auth-support-options">
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Acceso%20%C3%A1rea%20de%20miembros`}
                className="auth-support-link"
              >
                <span className="auth-support-ico">✉</span>
                <span>{SUPPORT_EMAIL}</span>
              </a>
              <a
                href={SUPPORT_WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="auth-support-link"
              >
                <span className="auth-support-ico">✆</span>
                <span>WhatsApp · {SUPPORT_WHATSAPP}</span>
              </a>
            </div>
          </div>
        )}

        <div className="auth-actions auth-actions-single">
          <SubmitButton />
        </div>
      </form>

      <p className="auth-foot">
        Usa el mismo email del checkout para acceder al área de miembros.
      </p>
    </div>
  );
}
