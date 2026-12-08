import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  HeartPulse,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SAMPLE_QUESTIONS } from './homeData';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function HeroSection() {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  const currentQuestion = SAMPLE_QUESTIONS[questionIdx];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQuestion.correta;

  function handleSelectQuestion(index) {
    setQuestionIdx(index);
    setSelectedOption(null);
  }

  function handleNextQuestion() {
    const next = (questionIdx + 1) % SAMPLE_QUESTIONS.length;
    handleSelectQuestion(next);
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#F2F9FB] via-[#F9FCFD] to-white text-[var(--texto)]"
    >
      {/* Atmosfera clínica sutil com a paleta da marca */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-[-8%] size-[420px] rounded-full bg-[#6EC1D6]/18 blur-3xl" />
        <div className="absolute top-1/3 right-[-6%] size-[360px] rounded-full bg-[#1095B0]/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-64 rounded-full bg-[#FFC107]/8 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 md:px-10 md:py-20 lg:grid-cols-12 lg:gap-14 lg:px-14 lg:py-24">
        {/* Coluna de Proposta de Valor — Minimalista e Moderna */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#6EC1D6]/45 bg-white/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#0C6E85] shadow-2xs backdrop-blur-xs">
            <HeartPulse className="size-3.5 text-[#1095B0]" aria-hidden="true" />
            <span>Preparação Estratégica · Área da Saúde</span>
          </div>

          <h1
            id="hero-heading"
            className="mt-6 mb-5! text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[52px] lg:leading-[1.08]!"
          >
            Não é sobre estudar mais.{' '}
            <span className="block bg-gradient-to-r from-[#0C6E85] to-[#1095B0] bg-clip-text text-transparent">
              É sobre estudar certo.
            </span>
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-slate-600 sm:text-[17px]">
            Faça um simulado gratuito da área da saúde, receba seu diagnóstico
            por disciplina na hora e foque no que realmente importa para a sua
            aprovação.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              render={<Link to="/simulados" />}
              nativeButton={false}
              className="h-12 rounded-full bg-[#0C6E85] px-7 text-[15px] font-semibold text-white! no-underline! shadow-sm shadow-[#0C6E85]/20 transition-all hover:bg-[#09586b] active:translate-y-px"
            >
              Começar simulado grátis
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>

            <Button
              render={<a href="#areas-saude" />}
              nativeButton={false}
              variant="outline"
              className="h-12 rounded-full border-slate-200 bg-white/90 px-6 text-[15px] font-medium text-slate-700! no-underline! shadow-2xs transition-colors hover:border-[#6EC1D6] hover:bg-[#F1F7F9] hover:text-[#0C6E85]!"
            >
              Explorar áreas da saúde
            </Button>
          </div>

          {/* Métricas minimalistas */}
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-200/80 pt-7">
            <div>
              <dt className="text-xs font-medium text-slate-500">Acesso gratuito</dt>
              <dd className="mt-1 m-0 text-sm font-semibold text-slate-900 sm:text-[15px]">
                1 simulado completo
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Diagnóstico</dt>
              <dd className="mt-1 m-0 text-sm font-semibold text-slate-900 sm:text-[15px]">
                Nota por disciplina
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Direcionamento</dt>
              <dd className="mt-1 m-0 text-sm font-semibold text-slate-900 sm:text-[15px]">
                Plano de estudos
              </dd>
            </div>
          </dl>

          {/* Indicação discreta de fase piloto */}
          <p
            role="note"
            className="mt-6 mb-0 inline-flex items-center gap-2 rounded-full bg-[#FEF9E7] px-3.5 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-[#FFC107]/40"
          >
            <span
              className="size-2 shrink-0 rounded-full bg-[#FFC107]"
              aria-hidden="true"
            />
            <span>
              Fase piloto: acesso completo liberado para administradores no momento.
            </span>
          </p>
        </div>

        {/* Coluna Interativa: Prévia de Questão Clínica (mantida) */}
        <div className="lg:col-span-6">
          <Card className="border border-slate-200/80 bg-white text-[var(--texto)] shadow-[0_20px_50px_-15px_rgba(12,110,133,0.14)]">
            <CardHeader className="border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fundo)] px-3 py-1 text-xs font-semibold text-[var(--escuro)]">
                  <Activity className="size-3.5 text-[var(--azul)]" aria-hidden="true" />
                  Teste interativo · Amostra
                </span>
                <span className="text-xs font-medium text-[var(--suave)]">
                  Questão {questionIdx + 1} de {SAMPLE_QUESTIONS.length}
                </span>
              </div>

              <CardTitle className="mt-2 text-lg font-bold text-[var(--escuro)] sm:text-xl">
                Experimente uma questão da área da saúde
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Escolha um tema e clique em uma alternativa para ver o feedback imediato.
              </CardDescription>

              {/* Seletor de tema da amostra */}
              <div
                role="group"
                aria-label="Selecionar tema da questão de amostra"
                className="mt-2 flex flex-wrap gap-2"
              >
                {SAMPLE_QUESTIONS.map((q, idx) => {
                  const active = idx === questionIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectQuestion(idx)}
                      className={cn(
                        'min-h-9 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--azul)]',
                        active
                          ? 'bg-[var(--escuro)] text-white'
                          : 'bg-[var(--fundo)] text-[var(--escuro)] hover:bg-[#dceef3]'
                      )}
                    >
                      {q.area}
                    </button>
                  );
                })}
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              <p className="mb-2 text-xs font-semibold tracking-wide text-[var(--azul)] uppercase">
                {currentQuestion.banca}
              </p>
              <p className="mb-4 text-sm leading-relaxed font-medium text-[var(--texto)] sm:text-[15px]">
                {currentQuestion.enunciado}
              </p>

              <div
                role="radiogroup"
                aria-label="Alternativas da questão de amostra"
                className="space-y-2.5"
              >
                {currentQuestion.alternativas.map((alt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isOptionCorrect = idx === currentQuestion.correta;

                  let stateStyle =
                    'border-slate-200 bg-white text-[var(--texto)] hover:border-[var(--azul)] hover:bg-[var(--fundo)]/60';
                  if (hasAnswered) {
                    if (isOptionCorrect) {
                      stateStyle =
                        'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isSelected) {
                      stateStyle =
                        'border-rose-500 bg-rose-50 text-rose-950';
                    } else {
                      stateStyle =
                        'border-slate-200 bg-slate-50/70 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={alt}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedOption(idx)}
                      className={cn(
                        'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--azul)]',
                        stateStyle
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            'flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                            hasAnswered && isOptionCorrect
                              ? 'bg-emerald-600 text-white'
                              : hasAnswered && isSelected
                                ? 'bg-rose-600 text-white'
                                : 'bg-[var(--fundo)] text-[var(--escuro)]'
                          )}
                        >
                          {LETTERS[idx]}
                        </span>
                        <span>{alt}</span>
                      </span>

                      {hasAnswered && isOptionCorrect && (
                        <span className="shrink-0 text-xs font-bold text-emerald-700">
                          Correta
                        </span>
                      )}
                      {hasAnswered && isSelected && !isOptionCorrect && (
                        <span className="shrink-0 text-xs font-bold text-rose-700">
                          Sua escolha
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Região live acessível com explicação clínica */}
              <div aria-live="polite" className="mt-4">
                {hasAnswered ? (
                  <div
                    className={cn(
                      'rounded-xl border p-3.5 text-xs leading-relaxed sm:text-sm',
                      isCorrect
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-amber-200 bg-amber-50 text-slate-900'
                    )}
                  >
                    <p className="m-0 font-bold">
                      {isCorrect
                        ? 'Resposta certa! Excelente raciocínio clínico.'
                        : `Quase lá! A alternativa correta é a ${LETTERS[currentQuestion.correta]}.`}
                    </p>
                    <p className="mt-1 mb-0 text-[var(--suave)]">
                      {currentQuestion.explicacao}
                    </p>
                  </div>
                ) : (
                  <p className="m-0 flex items-center gap-2 text-xs text-[var(--suave)]">
                    <HelpCircle className="size-4 shrink-0 text-[var(--azul)]" aria-hidden="true" />
                    Selecione uma alternativa acima para testar o feedback instantâneo.
                  </p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleNextQuestion}
                className="h-10 cursor-pointer rounded-full border-[var(--claro)] px-4 text-xs font-semibold text-[var(--escuro)] hover:bg-[var(--fundo)]"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Próxima amostra
              </Button>

              <Link
                to="/simulados"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-bold text-[var(--escuro)]! underline-offset-4 hover:underline"
              >
                Ir para simulados completos
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
