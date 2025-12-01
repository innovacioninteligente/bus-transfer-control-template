import { validateInvitation } from '@/actions/invitation/validate';
import { AcceptInvitationForm } from '@/components/features/auth/accept-invitation-form';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface InvitePageProps {
    params: Promise<{
        token: string;
        locale: string;
    }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
    const { token } = await params;
    const result = await validateInvitation(token);

    if (!result.success || !result.data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/20">
                <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg text-center dark:bg-zinc-900">
                    <div className="flex justify-center">
                        <div className="p-3 rounded-full bg-destructive/10">
                            <AlertCircle className="w-10 h-10 text-destructive" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-destructive">Invalid Invitation</h1>
                    <p className="text-muted-foreground">
                        {result.error || "This invitation link is invalid or has expired."}
                    </p>
                    <Button asChild variant="outline">
                        <Link href="/login">Return to Login</Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen p-4 bg-muted/20">
            <AcceptInvitationForm
                token={token}
                email={result.data.email}
                role={result.data.role}
            />
        </div>
    );
}
