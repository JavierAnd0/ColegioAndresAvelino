'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
    { label: 'Inicio',      href: '/' },
    { label: 'Actividades', href: '/actividades' },
    { label: 'Calendario',  href: '/calendario' },
    { label: 'Blog',        href: '/blog' },
    { label: 'Nosotros',    href: '/nosotros' },
    { label: 'Contacto',    href: '/contacto' },
];

function LockIcon({ open }) {
    return open ? (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 018 0m0 0v1M5 11h14a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2z" />
        </svg>
    ) : (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
    );
}

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const { isAuthenticated } = useAuth();

    // Una publicación o una actividad también marcan su sección
    const isActive = (href) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));

    const handleHomeClick = (e) => {
        if (pathname === '/') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setIsOpen(false);
        }
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-neutral-300">
            <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

                {/* Logo */}
                <Link href="/" onClick={handleHomeClick} className="flex items-center flex-shrink-0 group">
                    <img 
                        src="/logo.png" 
                        alt="Logo Institución Educativa Misael Pastrana Borrero" 
                        className="h-10 sm:h-12 w-auto object-contain"
                    />
                </Link>

                {/* Links Desktop */}
                <ul className="hidden md:flex items-center gap-1 lg:gap-3">
                    {navLinks.map((link) => {
                        const active = isActive(link.href);
                        return (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    onClick={link.href === '/' ? handleHomeClick : undefined}
                                    aria-current={active ? 'page' : undefined}
                                    className={`inline-flex items-center h-16 px-3 border-b-4 border-t-4 border-t-transparent font-semibold ${active
                                        ? 'border-b-brand-800 text-brand-900'
                                        : 'border-b-transparent text-neutral-700 hover:text-brand-800 hover:border-b-neutral-400'}`}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Admin - Desktop */}
                <div className="hidden md:flex items-center">
                    <Link
                        href="/admin"
                        title={isAuthenticated ? 'Panel admin (sesión activa)' : 'Acceder al panel admin'}
                        aria-label={isAuthenticated ? 'Panel admin (sesión activa)' : 'Acceder al panel admin'}
                        className={`w-11 h-11 flex items-center justify-center
                            ${isAuthenticated
                                ? 'text-brand-800 hover:bg-neutral-100'
                                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                            }`}
                    >
                        <LockIcon open={isAuthenticated} />
                    </Link>
                </div>

                {/* Hamburguesa */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="md:hidden w-11 h-11 -mr-2 flex items-center justify-center text-neutral-800 hover:bg-neutral-100 cursor-pointer"
                    aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
                    aria-expanded={isOpen}
                    aria-controls="menu-movil"
                >
                    <div className="flex flex-col gap-1.5 w-5">
                        <span className={`block h-0.5 bg-current transition-[transform,opacity] duration-300 ${isOpen ? 'rotate-45 translate-y-2' : ''}`} />
                        <span className={`block h-0.5 bg-current transition-[transform,opacity] duration-300 ${isOpen ? 'opacity-0 scale-x-0' : ''}`} />
                        <span className={`block h-0.5 bg-current transition-[transform,opacity] duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                    </div>
                </button>
            </nav>

            {/* Menú Mobile */}
            <div
                id="menu-movil"
                inert={!isOpen}
                className={`md:hidden overflow-hidden transition-opacity duration-200 ease-out ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div className="bg-white border-t border-neutral-200 px-4 py-3 flex flex-col gap-1">
                    {navLinks.map((link) => {
                        const active = isActive(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={(e) => {
                                    if (link.href === '/') handleHomeClick(e);
                                    else setIsOpen(false);
                                }}
                                aria-current={active ? 'page' : undefined}
                                className={`px-4 py-3 font-semibold ${active ? 'bg-brand-800 text-white' : 'text-neutral-800 hover:bg-neutral-100'}`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                    <div className="pt-2 border-t border-neutral-100 mt-1">
                        <Link href="/admin" onClick={() => setIsOpen(false)}
                            className={`flex items-center gap-2.5 px-4 py-3 font-semibold
                                ${isAuthenticated
                                    ? 'text-brand-800 hover:bg-neutral-100'
                                    : 'text-neutral-700 hover:bg-neutral-100'
                                }`}>
                            <LockIcon open={isAuthenticated} />
                            {isAuthenticated ? 'Panel admin' : 'Acceder al admin'}
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}
