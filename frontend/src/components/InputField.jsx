import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function InputField({
  id,
  name,
  label,
  labelHint,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  options = [],
  min,
  max,
  required = false,
  disabled = false,
  autoComplete
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="form-group">
      {label && (
        <label className="form-label" htmlFor={id || name}>
          {Icon && <Icon size={15} />}
          <span>{label}</span>
          {labelHint && (
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              {labelHint}
            </span>
          )}
        </label>
      )}

      {type === 'select' ? (
        <select
          id={id || name}
          name={name}
          className="form-select"
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
        >
          {options.map((opt) => {
            const optValue = typeof opt === 'string' ? opt : opt.value;
            const optLabel = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      ) : isPassword ? (
        <div className="input-with-icon">
          <input
            id={id || name}
            name={name}
            type={inputType}
            className="form-input"
            placeholder={placeholder}
            value={value ?? ''}
            onChange={onChange}
            required={required}
            disabled={disabled}
            autoComplete={autoComplete}
          />
          <button
            type="button"
            className="input-icon-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      ) : (
        <input
          id={id || name}
          name={name}
          type={inputType}
          className="form-input"
          placeholder={placeholder}
          value={value ?? ''}
          onChange={onChange}
          min={min}
          max={max}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
        />
      )}

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
