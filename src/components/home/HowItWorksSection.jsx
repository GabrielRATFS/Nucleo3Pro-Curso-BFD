import { useState } from 'react';
import { BarChart3, Check, ClipboardCheck, GraduationCap } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { HOW_IT_WORKS_STEPS } from './homeData';

const STEP_ICONS = [ClipboardCheck, BarChart3, GraduationCap];

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = HOW_IT_WORKS_STEPS[activeStep];

  return (
    <section
      id="como-funciona"
      aria-labelledby="how-heading"
      className="bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-14">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#1095B0] uppercase">
            Jornada de diagnóstico
          </p>
          <h2
            id="how-heading"
            className="mt-2 mb-3! text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Como funciona na prática
          </h2>
          <p className="m-0 text-base leading-relaxed text-slate-600">
            Em três etapas simples, você sai do estudo genérico e passa a
            treinar exatamente o que faz sua pontuação subir.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map((step, idx) => {
            const Icon = STEP_ICONS[idx];
            const isSelected = idx === activeStep;

            return (
              <Card
                key={step.numero}
                className={cn(
                  'relative flex flex-col justify-between transition-all',
                  isSelected
                    ? 'border-[#6EC1D6] bg-[#F4FAFC] shadow-[0_12px_30px_-14px_rgba(12,110,133,0.16)]'
                    : 'border-slate-200/80 bg-white shadow-2xs hover:border-[#6EC1D6]/70 hover:bg-[#FAFDFE]'
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={cn(
                        'flex size-11 items-center justify-center rounded-xl transition-colors',
                        isSelected
                          ? 'bg-[#0C6E85] text-white'
                          : 'bg-[#F1F7F9] text-[#0C6E85]'
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
                      Etapa {step.numero}
                    </span>
                  </div>

                  <CardTitle className="mt-4 text-lg font-bold text-slate-900">
                    {step.titulo}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-slate-600">
                    {step.resumo}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-2">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveStep(idx)}
                    className={cn(
                      'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1095B0]',
                      isSelected
                        ? 'bg-[#0C6E85] text-white'
                        : 'bg-[#F1F7F9] text-[#0C6E85] hover:bg-[#E2F1F5]'
                    )}
                  >
                    {isSelected && <Check className="size-3.5" aria-hidden="true" />}
                    {isSelected ? 'Etapa selecionada' : 'Ver detalhes desta etapa'}
                  </button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Painel contextual da etapa selecionada */}
        <div
          aria-live="polite"
          className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#6EC1D6]/40 bg-[#F7FBFD] px-6 py-5 sm:flex-row sm:items-center"
        >
          <div>
            <p className="m-0 text-xs font-semibold tracking-wide text-[#1095B0] uppercase">
              Detalhe · Etapa {current.numero}
            </p>
            <p className="mt-1 mb-0 text-sm leading-relaxed font-medium text-slate-800 sm:text-base">
              {current.detalhe}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-slate-700 sm:self-center">
            <span className="size-2 rounded-full bg-[#FFC107]" aria-hidden="true" />
            {current.meta}
          </span>
        </div>
      </div>
    </section>
  );
}
