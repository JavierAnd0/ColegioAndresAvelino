'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import emailjs from '@emailjs/browser';
import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import FormField from '@/components/molecules/FormField';
import AlertMessage from '@/components/molecules/AlertMessage';
import Button from '@/components/atoms/Button';
import Label from '@/components/atoms/Typography/Label';
import Textarea from '@/components/atoms/Textarea';
import { LuMapPin, LuClock, LuSend } from 'react-icons/lu';

const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

// Teléfono y correo: sin datos aún. Agregarlos aquí cuando estén confirmados.
const info = [
    { Icon: LuMapPin, title: 'Dirección', desc: 'KR 8 # 5-51, Rivera, Huila' },
    { Icon: LuClock, title: 'Horario', desc: 'Lunes a viernes, 7:00 a. m. a 5:00 p. m.' },
];

// Orden visual de los campos: al fallar la validación, el foco va al primero con error
const FIELD_ORDER = ['nombre', 'email', 'telefono', 'asunto', 'mensaje'];

const spamWords = [
    'viagra', 'casino', 'bitcoin', 'loan', 'crypto', 'seo service',
    'free money', 'click here', 'buy now', 'lottery', 'winner',
];
const detectarSpam = (texto) => {
    const lower = texto.toLowerCase();
    return spamWords.some((word) => lower.includes(word));
};
const contarLinks = (texto) => {
    const matches = texto.match(/(https?:\/\/[^\s]+)/g);
    return matches ? matches.length : 0;
};
const telefonoRegex = /^3\d{9}$/;
const formatTelefono = (value) => {
    const numeros = value.replace(/\D/g, '').slice(0, 10);
    if (numeros.length <= 3) return numeros;
    if (numeros.length <= 6) return `${numeros.slice(0, 3)} ${numeros.slice(3)}`;
    return `${numeros.slice(0, 3)} ${numeros.slice(3, 6)} ${numeros.slice(6)}`;
};

export default function ContactoPage() {
    const [form, setForm] = useState({
        nombre: '', email: '', telefono: '', asunto: '', mensaje: '', botcheck: '',
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const formRef = useRef(null);

    useEffect(() => { setStartTime(Date.now()); }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'telefono') {
            const limpio = value.replace(/\D/g, '').slice(0, 10);
            setForm(prev => ({ ...prev, telefono: limpio }));
            setErrors(prev => ({ ...prev, telefono: '' }));
            return;
        }
        setForm(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!form.nombre.trim()) newErrors.nombre = 'El nombre es obligatorio';
        if (!form.email.trim()) newErrors.email = 'El correo es obligatorio';
        if (!form.asunto.trim()) newErrors.asunto = 'El asunto es obligatorio';
        if (!form.mensaje.trim()) newErrors.mensaje = 'El mensaje es obligatorio';
        if (form.email && !/\S+@\S+\.\S+/.test(form.email))
            newErrors.email = 'Revisa el correo: debe ser como nombre@correo.com';
        if (form.telefono && !telefonoRegex.test(form.telefono))
            newErrors.telefono = 'Escribe un celular de 10 dígitos que empiece por 3';
        if (detectarSpam(form.mensaje) || detectarSpam(form.asunto))
            newErrors.mensaje = 'El mensaje tiene palabras que solemos recibir en correo no deseado. Cámbialas para enviarlo.';
        if (contarLinks(form.mensaje) > 2)
            newErrors.mensaje = 'Incluye máximo 2 enlaces.';
        if (form.botcheck !== '')
            newErrors.general = 'Detección de spam activada.';
        if (startTime && (Date.now() - startTime) / 1000 < 3)
            newErrors.general = 'Por favor, tómate un momento para completar el formulario.';
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setAlert(newErrors.general ? { type: 'error', message: newErrors.general } : null);
            const firstInvalid = FIELD_ORDER.find((name) => newErrors[name]);
            if (firstInvalid) formRef.current?.elements[firstInvalid]?.focus();
            return;
        }
        if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
            setAlert({ type: 'error', message: 'El formulario no está disponible en este momento. Inténtalo más tarde.' });
            return;
        }
        setLoading(true);
        setAlert(null);
        try {
            const templateParams = {
                nombre: form.nombre,
                email: form.email,
                telefono: form.telefono ? formatTelefono(form.telefono) : 'No proporcionado',
                asunto: form.asunto,
                mensaje: form.mensaje,
            };
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, { publicKey: EMAILJS_PUBLIC_KEY });
            setAlert({ type: 'success', message: 'Mensaje enviado. Te responderemos pronto.' });
            setForm({ nombre: '', email: '', telefono: '', asunto: '', mensaje: '', botcheck: '' });
            setStartTime(Date.now());
        } catch (err) {
            console.error('[EmailJS] Error al enviar mensaje de contacto:', err);
            setAlert({ type: 'error', message: 'No pudimos enviar el mensaje. Lo que escribiste sigue aquí: inténtalo de nuevo.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainLayout>

            <PageHero
                title={<>Estamos aquí<br /></>}
                accent="para ayudarte"
                subtitle="Resuelve tus dudas, solicita información o simplemente salúdanos. Nuestro equipo responderá a la brevedad."
            />

            <div className="max-w-6xl mx-auto px-4 pt-12 pb-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-16 gap-y-10">
                <dl className="flex flex-col sm:flex-row lg:flex-col gap-x-12 gap-y-6">
                    {info.map(({ Icon, title, desc }) => (
                        <div key={title}>
                            <dt className="font-display font-bold text-neutral-900 flex items-center gap-2">
                                <Icon aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-brand-700" />
                                {title}
                            </dt>
                            <dd className="mt-1 pl-7 text-neutral-700 leading-relaxed">{desc}</dd>
                        </div>
                    ))}
                </dl>

                <section aria-labelledby="titulo-formulario" className="max-w-2xl w-full">
                    <h2 id="titulo-formulario" className="font-display text-2xl md:text-3xl font-bold text-neutral-900">Envíanos un mensaje</h2>
                    <p className="text-neutral-700 mt-2 mb-8">
                        Los campos con <span className="text-red-700">*</span> son obligatorios.
                    </p>

                    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                        {/* Honeypot */}
                        <input
                            type="text"
                            name="botcheck"
                            value={form.botcheck}
                            onChange={handleChange}
                            style={{ display: 'none' }}
                            tabIndex={-1}
                            autoComplete="off"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                                label="Nombre completo"
                                name="nombre"
                                autoComplete="name"
                                aria-required
                                placeholder="Tu nombre"
                                value={form.nombre}
                                onChange={handleChange}
                                error={errors.nombre}
                                required
                            />
                            <FormField
                                label="Correo"
                                name="email"
                                type="email"
                                autoComplete="email"
                                aria-required
                                placeholder="nombre@correo.com"
                                value={form.email}
                                onChange={handleChange}
                                error={errors.email}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                                label="Celular"
                                name="telefono"
                                type="tel"
                                inputMode="numeric"
                                autoComplete="tel-national"
                                placeholder="300 123 4567"
                                value={formatTelefono(form.telefono)}
                                onChange={handleChange}
                                error={errors.telefono}
                            />
                            <FormField
                                label="Asunto"
                                name="asunto"
                                aria-required
                                placeholder="¿En qué podemos ayudarte?"
                                value={form.asunto}
                                onChange={handleChange}
                                error={errors.asunto}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label htmlFor="mensaje" required>Mensaje</Label>
                            <Textarea
                                id="mensaje"
                                aria-required
                                name="mensaje"
                                rows={5}
                                placeholder="Escribe tu mensaje aquí..."
                                value={form.mensaje}
                                onChange={handleChange}
                                error={errors.mensaje}
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            loading={loading}
                            className="w-full flex items-center justify-center gap-2"
                        >
                            {!loading && <LuSend className="w-4 h-4" />}
                            {loading ? 'Enviando…' : 'Enviar mensaje'}
                        </Button>
                    </form>

                    {/* Debajo del botón: es donde está la vista al enviar. No se cierra solo. */}
                    {alert && (
                        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert(null)} duration={0} className="mt-5" />
                    )}

                    <p className="mt-5 text-sm text-neutral-600">
                        Tratamos tus datos según nuestra{' '}
                        <Link href="/privacidad" className="font-semibold text-brand-700 underline underline-offset-2">política de privacidad</Link>.
                    </p>
                </section>
            </div>
        </MainLayout>
    );
}
