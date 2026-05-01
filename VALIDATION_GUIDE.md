# Validation & Security Guide

This project includes a set of validation utilities located in `src/lib/validation.ts` to protect against common web vulnerabilities and ensure data integrity.

## 1. Core Principles

- **Sanitize Early**: Always sanitize user input before displaying it back to the user to prevent XSS.
- **Validate Everything**: Never trust client-side data. Even though we validate on the frontend, these utilities should be mirrored or enforced by Supabase RLS (Row Level Security).
- **Defense in Depth**: We use multiple layers (Regex, Sanitization, Pattern Matching) to protect the application.

## 2. Usage Examples

### Validating a Sign-Up Form
```typescript
import { validateEmail, validatePassword, validateUsername } from './lib/validation';

const handleSubmit = (e) => {
  const emailValid = validateEmail(formData.email);
  const passwordResult = validatePassword(formData.password);
  
  if (!emailValid) {
    setError("Invalid email format");
    return;
  }
  
  if (!passwordResult.isValid) {
    setError(passwordResult.errors[0]);
    return;
  }
  
  // Proceed with Supabase signUp...
};
```

### Sanitizing Comments or Bio
When allowing users to post text that other users might see:

```typescript
import { validateTextInput } from './lib/validation';

const handlePost = (text) => {
  const result = validateTextInput(text, "Comment", 200);
  
  if (!result.isValid) {
    alert(result.message);
    return;
  }
  
  // result.sanitizedValue contains escaped HTML characters
  await supabase.from('comments').insert({ content: result.sanitizedValue });
};
```

## 3. Vulnerability Protection

| Vulnerability | Protection Mechanism |
| :--- | :--- |
| **XSS** | `sanitizeInput` escapes `<`, `>`, `&`, `"`, `'` characters. |
| **SQL Injection** | Supabase uses `PostgREST` which handles parameterization. `isPotentiallyMalicious` adds a secondary regex-based guard. |
| **Brute Force** | Handled by Rate Limiter (see `RATE_LIMIT_GUIDE.md`) and Supabase Auth settings. |
| **Insecure Passwords** | `validatePassword` enforces complex requirements (length, case, numbers, special chars). |
