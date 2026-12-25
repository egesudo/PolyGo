/**
 * Validation Utilities for React + Supabase
 * Provides robust sanitization and validation patterns.
 */

/**
 * Basic Sanitization: Escapes dangerous characters to prevent XSS
 */
export const sanitizeInput = (text: string): string => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

/**
 * Validates Email Address
 */
export const validateEmail = (email: string): boolean => {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email);
};

/**
 * Validates Password Strength
 * Min 6 chars
 */
export const validatePassword = (password: string): { 
  isValid: boolean; 
  errors: string[] 
} => {
  const errors: string[] = [];
  if (password.length < 6) errors.push("Password must be at least 6 characters long.");

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates Username
 * 3-16 chars, alpha-numeric and underscores only
 */
export const validateUsername = (username: string): boolean => {
  const re = /^[a-zA-Z0-9_]{3,16}$/;
  return re.test(username);
};

/**
 * Advanced Guard against SQL Injection Patterns
 * Note: Supabase/PostgREST uses parameterized queries, making this mostly redundant but good for a "Defensive Depth" approach.
 */
export const isPotentiallyMalicious = (text: string): boolean => {
  const patterns = [
    /SELECT\s.*\sFROM/i,
    /INSERT\sINTO/i,
    /UPDATE\s.*\sSET/i,
    /DELETE\sFROM/i,
    /DROP\sTABLE/i,
    /UNION\sSELECT/i,
    /--/i,
    /OR\s1=1/i,
    /<script/i,
    /javascript:/i,
    /onerror=/i
  ];
  return patterns.some(pattern => pattern.test(text));
};

/**
 * Combined Validation Result Type
 */
export interface ValidationResult {
  isValid: boolean;
  message: string;
  sanitizedValue: string;
}

/**
 * Comprehensive Text Input Validation
 */
export const validateTextInput = (text: string, label: string = "Input", maxLength: number = 500): ValidationResult => {
  const trimmed = text.trim();
  
  if (!trimmed) {
    return { isValid: false, message: `${label} cannot be empty.`, sanitizedValue: "" };
  }

  if (trimmed.length > maxLength) {
    return { isValid: false, message: `${label} is too long (max ${maxLength} chars).`, sanitizedValue: trimmed };
  }

  if (isPotentiallyMalicious(trimmed)) {
    return { isValid: false, message: `Potential malicious content detected in ${label}.`, sanitizedValue: trimmed };
  }

  return {
    isValid: true,
    message: "Success",
    sanitizedValue: sanitizeInput(trimmed)
  };
};

/**
 * Auth form check. Sign-in only needs a well-formed email and a password
 * (accounts created under older rules must still be able to log in);
 * sign-up also applies the password rules.
 */
export const validateAuthForm = (mode: 'signin' | 'signup', email: string, password: string): string | null => {
  if (!validateEmail(email.trim())) return "Please enter a valid email address.";
  if (!password) return "Please enter your password.";
  if (mode === 'signup') {
    const result = validatePassword(password);
    if (!result.isValid) return result.errors[0];
  }
  return null;
};
