import { LoginForm } from '@/components/auth/login-form';
import { useTranslations } from 'next-intl';

export default function LoginPage() {
    const t = useTranslations('Auth.Login');

    return (
        <div className="container mx-auto flex items-center justify-center min-h-screen py-12">
            <div className="w-full max-w-md space-y-6 p-6 bg-card rounded-lg border shadow-sm">
                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold">{t('title')}</h1>
                    <p className="text-muted-foreground">{t('subtitle')}</p>
                </div>
                <LoginForm />
            </div>
        </div>
    );
}
