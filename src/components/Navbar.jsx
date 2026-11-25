import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, LogOut } from 'lucide-react';
import { useAuth } from '@/auth.jsx';
import logoPreparaPro from '@/assets/logo-preparapro.png';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from 'cn';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [aberto, setAberto] = useState(false);

  const fechar = () => setAberto(false);

  const isSimuladosActive =
    pathname.startsWith('/simulados') || pathname.startsWith('/simulado');
  const isAdminActive = pathname.startsWith('/admin');

  const navLinkClass = (active) =>
    cn(
      'rounded-full px-4 py-2 text-[15px] font-medium transition-colors no-underline!',
      active
        ? 'bg-[var(--fundo)] text-[var(--azul)]! font-semibold'
        : 'text-[var(--escuro)]! hover:bg-[var(--fundo)] hover:text-[var(--azul)]!'
    );

  const mobileLinkClass = (active) =>
    cn(
      'flex items-center rounded-xl px-4 py-3 text-[15px] font-medium transition-colors no-underline!',
      active
        ? 'bg-[var(--fundo)] text-[var(--azul)]! font-semibold'
        : 'text-[var(--escuro)]! hover:bg-[var(--fundo)] hover:text-[var(--azul)]!'
    );

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--claro)]/30 bg-white">
      <div className="mx-auto flex h-18 items-center justify-between px-5 md:px-14">
        <Link
          to="/"
          onClick={fechar}
          className="flex shrink-0 items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--azul)]"
        >
          <img
            src={logoPreparaPro}
            alt="PreparaPro · Cursos e Concursos"
            className="h-10 w-auto object-contain md:h-11"
          />
        </Link>

        {/* Navegação Desktop */}
        <div className="hidden items-center gap-5 md:flex">
          <NavigationMenu>
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuLink
                  render={<NavLink to="/simulados" />}
                  active={isSimuladosActive}
                  className={navLinkClass(isSimuladosActive)}
                >
                  Simulados
                </NavigationMenuLink>
              </NavigationMenuItem>

              {user?.role === 'admin' && (
                <NavigationMenuItem>
                  <NavigationMenuLink
                    render={<NavLink to="/admin" />}
                    active={isAdminActive}
                    className={navLinkClass(isAdminActive)}
                  >
                    Admin
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )}
            </NavigationMenuList>
          </NavigationMenu>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-[var(--suave)]">
                Olá, <strong className="font-semibold text-[var(--escuro)]">{user.nome}</strong>
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  logout();
                  fechar();
                }}
                className="h-10 cursor-pointer rounded-full border-2 border-[var(--escuro)] bg-white px-5 text-[15px] font-semibold text-[var(--escuro)] hover:bg-[var(--fundo)] hover:text-[var(--escuro)]"
              >
                <LogOut className="size-4" />
                Sair
              </Button>
            </div>
          ) : (
            <Button
              render={<Link to="/entrar" />}
              className="h-10 rounded-full bg-[var(--amarelo)] px-6 text-[15px] font-semibold text-black! no-underline! hover:bg-[#e6ad00]"
            >
              Entrar
            </Button>
          )}
        </div>

        {/* Navegação Mobile */}
        <div className="md:hidden">
          <Sheet open={aberto} onOpenChange={setAberto}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Abrir menu"
                  className="size-11 cursor-pointer rounded-xl border-2 border-[var(--escuro)] bg-white text-[var(--escuro)] hover:bg-[var(--fundo)] hover:text-[var(--escuro)]"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-72 flex-col border-l border-[var(--claro)]/40 bg-white p-0 sm:w-80"
            >
              <SheetHeader className="border-b border-[var(--fundo)] px-5 py-4 text-left">
                <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
                <Link to="/" onClick={fechar} className="inline-flex items-center">
                  <img
                    src={logoPreparaPro}
                    alt="PreparaPro · Cursos e Concursos"
                    className="h-9 w-auto object-contain"
                  />
                </Link>
              </SheetHeader>

              <nav className="flex flex-1 flex-col gap-2 px-4 py-5" aria-label="Menu principal">
                <NavLink
                  to="/simulados"
                  onClick={fechar}
                  className={mobileLinkClass(isSimuladosActive)}
                >
                  Simulados
                </NavLink>

                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={fechar}
                    className={mobileLinkClass(isAdminActive)}
                  >
                    Admin
                  </NavLink>
                )}

                <div className="mt-4 border-t border-[var(--fundo)] pt-4">
                  {user ? (
                    <div className="flex flex-col gap-3">
                      <span className="px-2 text-sm text-[var(--suave)]">
                        Olá, <strong className="font-semibold text-[var(--escuro)]">{user.nome}</strong>
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          logout();
                          fechar();
                        }}
                        className="h-11 w-full cursor-pointer rounded-full border-2 border-[var(--escuro)] bg-white text-[15px] font-semibold text-[var(--escuro)] hover:bg-[var(--fundo)] hover:text-[var(--escuro)]"
                      >
                        <LogOut className="size-4" />
                        Sair
                      </Button>
                    </div>
                  ) : (
                    <Button
                      render={<Link to="/entrar" onClick={fechar} />}
                      className="h-11 w-full rounded-full bg-[var(--amarelo)] text-[15px] font-semibold text-black! no-underline! hover:bg-[#e6ad00]"
                    >
                      Entrar
                    </Button>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
