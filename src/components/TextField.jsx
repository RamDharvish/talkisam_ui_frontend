export function TextField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  placeholder,
  type = 'text',
  autoComplete,
  optional = false,
  required = false,
}) {
  const isIdentifier = type === 'email'

  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        <span>{label}</span>
        {optional ? <span className="optional">Optional</span> : null}
      </label>
      <input
        id={id}
        name={name || id}
        className={error ? 'has-error' : ''}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={isIdentifier ? false : undefined}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error ? (
        <span id={`${id}-error`} className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  )
}
