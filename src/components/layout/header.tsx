import { Car } from 'lucide-react';
import { Link } from '@/navigation';
import { useTranslations } from 'next-intl';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { LanguageToggle } from '@/components/ui/language-toggle';

const Header = () => {
  const t = useTranslations('Header');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/95 backdrop-blur supports-[backdrop-filter]:bg-black/60 text-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className='flex items-center gap-2'>
            <Car className="h-7 w-7 text-amber-500" />
            <h1 className="text-xl font-bold tracking-tight text-white">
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
