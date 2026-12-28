export default function Input({
    type = 'text',
    name,
    placeholder,
    value,
    onChange,
    error,
    disabled = false,
    className = '',
    ...props
}) {
    return (
        <div className="flex flex-col gap-1 w-full">
            <input
                aria-invalid={error ? true : undefined}
                aria-describedby={error && name ? `${name}-error` : undefined}
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className={`
                    w-full px-3 py-2.5 text-base sm:text-sm
                    bg-white border rounded-lg
                    text-neutral-900 placeholder-neutral-400
                    transition-[border-color,box-shadow] duration-200 outline-none
                    ${error
                        ? 'border-red-600 focus:ring-2 focus:ring-red-600 focus:border-transparent'
                        : 'border-neutral-200 focus:ring-2 focus:ring-neutral-900 focus:border-transparent'
                    }
                    disabled:bg-neutral-50 disabled:cursor-not-allowed disabled:text-neutral-400
                    ${className}
                `}
                {...props}
            />
            {error && (
                <span id={name ? `${name}-error` : undefined} className="text-xs text-red-700">{error}</span>
            )}
        </div>
    );
}
