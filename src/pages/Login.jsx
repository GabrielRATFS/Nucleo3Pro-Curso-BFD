import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/auth.jsx';
import loginEnfermagemBg from '@/assets/login-enfermagem-bg.jpg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');

  if (user) return <Navigate to="/simulados" replace />;

  function enviar(e) {
    e.preventDefault();
    const r = login(email, senha);
    if (r.ok) nav(state?.from || '/simulados', { replace: true });
    else setErro(r.erro);
  }

  return (
    <section className="relative flex h-[calc(100vh-4.5rem)] min-h-[560px] w-full items-center justify-center overflow-hidden bg-white px-5">
      {/* Elementos 3D minimalistas de saúde e enfermagem sutis ao redor da viewport */}
      <img
        src={loginEnfermagemBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-center opacity-60 mix-blend-multiply select-none md:block"
      />

      {/* Respiro central e suavização das bordas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_54%_64%_at_50%_50%,rgba(255,255,255,0.98)_52%,rgba(255,255,255,0.28)_100%)]"
      />

      {/* Formulário centralizado */}
      <div className="relative z-10 w-full max-w-[360px]">
        <div className="text-center">
          <p className="text-base font-semibold tracking-tight text-[var(--azul)]">
            PreparaPro
          </p>
          <h1 className="mt-1 text-[34px] leading-tight font-bold tracking-tight text-[var(--texto)]">
            Entrar
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--suave)]">
            Entre para fazer o teste e receber sua nota com indicação de estudo.
          </p>
        </div>

        <form onSubmit={enviar} className="mt-7 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-[13px] font-medium text-[var(--escuro)]"
            >
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="nome@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              className="h-11 rounded-lg border-slate-200 bg-white px-3.5 text-sm text-[var(--texto)] shadow-xs placeholder:text-slate-400 focus-visible:border-[var(--azul)] focus-visible:ring-2 focus-visible:ring-[var(--azul)]/20"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="senha"
              className="text-[13px] font-medium text-[var(--escuro)]"
            >
              Senha
            </Label>
            <div className="relative">
              <Input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
                required
                className="h-11 rounded-lg border-slate-200 bg-white pr-11 pl-3.5 text-sm text-[var(--texto)] shadow-xs placeholder:text-slate-400 focus-visible:border-[var(--azul)] focus-visible:ring-2 focus-visible:ring-[var(--azul)]/20"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((prev) => !prev)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-lg text-slate-400 transition-colors hover:text-[var(--escuro)]"
              >
                {mostrarSenha ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {erro && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
            >
              {erro}
            </p>
          )}

          <Button
            type="submit"
            className="h-11 w-full cursor-pointer rounded-lg bg-[var(--azul)] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--escuro)]"
          >
            Entrar
          </Button>
        </form>

        <div className="mt-6 space-y-3 text-center">
          <Button
            type="button"
            variant="ghost"
            disabled
            className="h-auto px-2 py-1 text-sm font-medium text-[var(--escuro)] hover:bg-transparent"
          >
            Criar conta (em breve)
          </Button>

          <p className="text-xs leading-relaxed text-slate-400">
            Acesso restrito a administradores nesta fase.
          </p>
        </div>
      </div>
    </section>
  );
}
