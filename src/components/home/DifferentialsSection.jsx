import { useState } from 'react';
import {
  BookOpenCheck,
  ChevronDown,
  ShieldCheck,
  Stethoscope,
  Target,
} from 'lucide-react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { DIFFERENTIALS, FAQS } from './homeData';

const DIF_ICONS = {
  estrategia: Target,
  saude: Stethoscope,
  especialistas: BookOpenCheck,
  usabilidade: ShieldCheck,
};

export default function DifferentialsSection() {
  const [openFaq, setOpenFaq] = useState(FAQS[0].id);

  function toggleFaq(id) {
    setOpenFaq((prev) => (prev === id ? null : id));
  }

  return (
    <section
      aria-labelledby="differentials-heading"
      className="bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-14">
        {/* Diferenciais em Cards */}
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#1095B0] uppercase">
            Diferenciais PreparaPro
          </p>
          <h2
            id="differentials-heading"
            className="mt-2 mb-3! text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Projetado para quem atua ou estuda na saúde
          </h2>
          <p className="m-0 text-base leading-relaxed text-slate-600">
            Menos ruído visual, mais clareza pedagógica e foco absoluto nos
            temas que realmente diferenciam aprovados.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DIFFERENTIALS.map((item) => {
            const Icon = DIF_ICONS[item.id] || Target;
            return (
              <Card
                key={item.id}
                className="border-slate-200/80 bg-[#F9FCFD] shadow-none transition-all hover:border-[#6EC1D6] hover:bg-white hover:shadow-[0_12px_28px_-14px_rgba(12,110,133,0.14)]"
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-white text-[#0C6E85] shadow-2xs ring-1 ring-slate-200/70">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <span className="size-2 rounded-full bg-[#FFC107]" aria-hidden="true" />
                  </div>
                  <CardTitle className="mt-4 text-base font-bold text-slate-900">
                    {item.titulo}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-slate-600">
                    {item.descricao}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* FAQ Interativo e Acessível */}
        <div className="mt-14 grid gap-8 rounded-3xl border border-slate-200/80 bg-[#F7FBFD] p-6 sm:p-9 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="m-0 text-xs font-semibold tracking-wider text-[#1095B0] uppercase">
              Transparência e usabilidade
            </p>
            <h3 className="mt-2 mb-3 text-2xl font-bold tracking-tight text-slate-900">
              Dúvidas frequentes
            </h3>
            <p className="m-0 text-sm leading-relaxed text-slate-600 sm:text-base">
              Entenda como funciona o teste gratuito único, o acesso atual em
              fase piloto e a leitura do seu relatório por disciplina.
            </p>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {FAQS.map((faq) => {
              const isOpen = openFaq === faq.id;
              const panelId = `faq-panel-${faq.id}`;
              const buttonId = `faq-btn-${faq.id}`;

              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-shadow hover:shadow-2xs"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(faq.id)}
                    className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-[#F7FBFD] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1095B0] sm:text-[15px]"
                  >
                    <span>{faq.pergunta}</span>
                    <ChevronDown
                      className={cn(
                        'size-5 shrink-0 text-[#1095B0] transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-slate-100 px-5 pt-3 pb-4 text-sm leading-relaxed text-slate-600"
                    >
                      {faq.resposta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
