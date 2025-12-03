import { Car } from 'lucide-react';
import { Link } from '@/navigation';
import { useTranslations } from 'next-intl';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { LanguageToggle } from '@/components/ui/language-toggle';

const Header = () => {
  const t = useTranslations('Header');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className='flex items-center gap-2'>
            <img
              src="https://firebasestorage.googleapis.com/v0/b/local-digital-eye.firebasestorage.app/o/public%2Fimages%2Flogo.png?alt=media&token=605ffe6e-2468-4c1c-a589-4388ee449481"
              alt="Bus Transfer Control Logo"
              className="h-12 w-auto"
            />
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {t('title')}
            </h1>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
