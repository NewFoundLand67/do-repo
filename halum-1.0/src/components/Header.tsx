import { ThemeToggle } from './ThemeToggle';

export function Header() {
  return (
    <header className="w-full py-4 px-6 border-b border-white/10 bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">
          Retrieve, Simplify — <span className="text-primary">Halum</span>
        </h1>
        <ThemeToggle />
      </div>
    </header>
  );
}
