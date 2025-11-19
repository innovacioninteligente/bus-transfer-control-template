import { FileText, Waypoints } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const Header = () => {
  return (
    <header className="w-full border-b border-white/10">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <FileText className="h-7 w-7 text-primary" />
          <h1 className="text-xl font-bold tracking-tight font-headline text-foreground">
            Verifactu Invoicer
          </h1>
        </div>
        <div className="flex items-center gap-4">
            <Button asChild variant="ghost">
                <Link href="/hoja-de-ruta">
                    <Waypoints className="mr-2 h-4 w-4"/>
                    Hoja de Ruta
                </Link>
            </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
