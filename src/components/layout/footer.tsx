'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

export function Footer() {
    const t = useTranslations('Index.Footer');
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800">
            <div className="w-full px-4 md:w-[80vw] md:px-0 mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="text-white text-lg font-bold mb-4">Bus Transfer Control</h3>
                        <p className="text-sm max-w-xs">
                            {t('description')}
                        </p>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-4">{t('Product.title')}</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="#features" className="hover:text-white transition-colors">{t('Product.features')}</Link></li>
                            <li><Link href="#" className="hover:text-white transition-colors">{t('Product.pricing')}</Link></li>
                            <li><Link href="#" className="hover:text-white transition-colors">{t('Product.demo')}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-4">{t('Legal.title')}</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="#" className="hover:text-white transition-colors">{t('Legal.privacy')}</Link></li>
                            <li><Link href="#" className="hover:text-white transition-colors">{t('Legal.terms')}</Link></li>
                            <li><Link href="#" className="hover:text-white transition-colors">{t('Legal.cookies')}</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                    <div>
                        {t('rights', { year: currentYear })}
                    </div>
                    <div className="flex items-center gap-1">
                        <span>{t('poweredBy')}</span>
                        <a
                            href="https://consultoria.systems"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block hover:opacity-80 transition-opacity align-middle"
                        >
                            <img
                                src="https://firebasestorage.googleapis.com/v0/b/local-digital-eye.firebasestorage.app/o/public%2Fimages%2Flogo-consultoria.png?alt=media&token=f336b89c-4641-4b04-b90d-c6658b6bf773"
                                alt="ConsultorIA"
                                className="h-5 w-auto"
                            />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
