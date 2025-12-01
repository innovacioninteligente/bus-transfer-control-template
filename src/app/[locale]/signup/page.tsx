import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default function SignupPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/20">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg text-center dark:bg-zinc-900">
                <h1 className="text-2xl font-bold">Registration Closed</h1>
                <p className="text-muted-foreground">
                    Public registration is currently disabled. Please contact your administrator for an invitation.
                </p>
                <Button asChild className="w-full">
                    <Link href="/login">Go to Login</Link>
                </Button>
            </div>
        </div>
    );
}
