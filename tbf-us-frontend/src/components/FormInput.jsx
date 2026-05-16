const FormInput = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  icon,
  required = false,
  error,
  disabled = false,
  hint,
  children,
  ...rest
}) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-semibold text-on-surface">
          {label} {required && <span className="text-error">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="material-symbols-outlined absolute left-3 text-outline text-xl pointer-events-none">
            {icon}
          </span>
        )}
        {children ? (
          <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={`input-field ${icon ? 'pl-10' : ''} ${error ? 'border-error focus:border-error focus:shadow-[0_0_0_3px_rgba(186,26,26,0.12)]' : ''}`}
            {...rest}
          >
            {children}
          </select>
        ) : (
          <input
            id={name}
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            className={`input-field ${icon ? 'pl-10' : ''} ${error ? 'border-error focus:border-error focus:shadow-[0_0_0_3px_rgba(186,26,26,0.12)]' : ''}`}
            {...rest}
          />
        )}
      </div>
      {hint && !error && <p className="text-xs text-outline">{hint}</p>}
      {error && <p className="text-xs text-error flex items-center gap-1">
        <span className="material-symbols-outlined text-sm">error</span> {error}
      </p>}
    </div>
  )
}

export default FormInput
