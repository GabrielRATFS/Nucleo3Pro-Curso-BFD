import { Link } from 'react-router-dom';
import { ArrowRight, HeartPulse } from 'lucide-react';
import { useAuth } from '@/auth.jsx';
import { Button } from '@/components/ui/button';

export default function CtaSection() {
  const { user } = useAuth();

  return (
    <section
      aria-labelledby="cta-heading"
      className="border-t border-slate-100 bg-gradient-to-b from-white to-[#F2F9FB] py-16 md:py-20"
    >
      <div className="mx-auto max-w-5xl px-5 md:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#6EC1D6]/40 bg-white px-6 py-12 text-center shadow-[0_20px_50px_-15px_rgba(12,110,133,0.12)] sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-[#6EC1D6]/15 blur-3xl"
          />

          <div className="relative flex flex-col items-center">
            <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#F1F7F9] text-[#0C6E85]">
              <HeartPulse className="size-6" aria-hidden="true" />
            </div>

            <h2
              id="cta-heading"
              className="mt-5 mb-3! text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
            >
              Seu plano de aprovação começa com um diagnóstico claro.
            </h2>

            <p className="m-0 max-w-2xl text-base leading-relaxed text-slate-600">
              Descubra agora seus pontos fortes e o que merece revisão imediata
              nas principais disciplinas de concursos e residências em saúde.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <Button
                render={<Link to="/simulados" />}
                nativeButton={false}
                className="h-12 rounded-full bg-[#0C6E85] px-8 text-[15px] font-semibold text-white! no-underline! shadow-sm shadow-[#0C6E85]/20 hover:bg-[#09586b]"
              >
                {user ? 'Acessar simulados' : 'Fazer meu teste grátis'}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>

              {!user && (
                <Button
                  render={<Link to="/entrar" />}
                  nativeButton={false}
                  variant="outline"
                  className="h-12 rounded-full border-slate-200 bg-white px-6 text-[15px] font-medium text-slate-700! no-underline! hover:border-[#6EC1D6] hover:bg-[#F1F7F9] hover:text-[#0C6E85]!"
                >
                  Entrar na plataforma
                </Button>
              )}
            </div>

            <p className="mt-5 mb-0 inline-flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="size-1.5 rounded-full bg-[#FFC107]" aria-hidden="true" />
              1 teste gratuito por pessoa · Correção na hora · Foco na área da saúde
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
