import { useId } from 'react';
import Label from '@/components/atoms/Typography/Label';
import Input from '@/components/atoms/Input';

export default function FormField({
    label,
    name,
    type = 'text',
    placeholder,
    value,
    onChange,
    error,
    required = false,
    disabled = false,
    className = '',
    ...inputProps
}) {
    // Sin `name`, la etiqueta igual queda unida al campo
    const autoId = useId();
    const id = name || autoId;
    return (
        <div className={`flex flex-col gap-1.5 w-full ${className}`}>
            {label && (
                <Label htmlFor={id} required={required}>
                    {label}
                </Label>
            )}
            <Input
                id={id}
                name={name}
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                error={error}
                disabled={disabled}
                {...inputProps}
            />
        </div>
    );
}