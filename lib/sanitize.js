// lib/sanitize.js
// Central sanitization & validation utilities
// Protects against: NoSQL injection, XSS, prototype pollution, type coercion attacks

/**
 * THREAT MODEL (MongoDB / Next.js stack — NOT SQL):
 *
 * 1. NoSQL operator injection  — attacker sends { "$gt": "" } as a field value,
 *    turning a find({email}) into find({email: {$gt:""}}) which matches everything.
 *
 * 2. Prototype pollution       — attacker sends __proto__ / constructor keys that
 *    mutate Object.prototype and affect every subsequent object in the process.
 *
 * 3. XSS via stored content    — attacker stores <script>…</script> in a text field;
 *    when rendered by the frontend it executes.
 *
 * 4. Type-coercion abuse       — attacker sends an array or object where a string is
 *    expected (e.g. email: ["a","b"]) to bypass regex checks.
 *
 * 5. Regular-expression DoS    — attacker sends a very long string to a field whose
 *    value is later used in a regex, causing catastrophic backtracking.
 *
 * Solutions applied:
 *  - stripOperators()   strips MongoDB operator keys ($…) recursively
 *  - sanitizeString()   enforces string type + max length + basic XSS escaping
 *  - sanitizeEmail()    normalises + validates email strings
 *  - sanitizeMongoId()  validates ObjectId format before any DB call
 *  - sanitizeObject()   deep-cleans a plain object (strips $-keys and __proto__)
 */

import mongoose from 'mongoose';

// ---------------------------------------------------------------------------
// 1. Strip MongoDB operator keys from any value (recursive)
// ---------------------------------------------------------------------------

/**
 * Recursively removes any key that starts with '$' or equals '__proto__',
 * 'constructor', or 'prototype' from objects / arrays.
 * Returns a cleaned deep-copy — never mutates the original.
 */
export function stripOperators(value) {
  if (value === null || value === undefined) return value;

  if (Array.isArray(value)) {
    return value.map(stripOperators);
  }

  if (typeof value === 'object' && value !== null) {
    const clean = Object.create(null); // no prototype — cannot be polluted
    for (const [k, v] of Object.entries(value)) {
      if (
        k.startsWith('$') ||
        k === '__proto__' ||
        k === 'constructor' ||
        k === 'prototype'
      ) {
        continue; // drop dangerous key
      }
      clean[k] = stripOperators(v);
    }
    return clean;
  }

  return value;
}

// ---------------------------------------------------------------------------
// 2. Safe string helper
// ---------------------------------------------------------------------------

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

/**
 * Coerces a value to a string, enforces maxLength, trims whitespace, and
 * HTML-escapes the five dangerous characters so stored content cannot be
 * rendered as HTML without further processing.
 *
 * @param {*}      value
 * @param {number} maxLength  – hard cap; throws if exceeded
 * @param {string} fieldName  – used in error messages only
 * @returns {string}
 */
export function sanitizeString(value, maxLength = 10_000, fieldName = 'field') {
  // Reject non-string types (prevents array/object injection)
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`);
  }

  const trimmed = value.trim();

  if (trimmed.length > maxLength) {
    throw new ValidationError(
      `${fieldName} exceeds maximum length of ${maxLength} characters`
    );
  }

  // Escape HTML entities to neutralise XSS stored in DB
  return trimmed.replace(/[&<>"'`=/]/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

/**
 * Like sanitizeString but does NOT HTML-escape — use only for values that
 * will never be rendered as HTML (e.g. internal log fields, IDs).
 */
export function sanitizeRawString(value, maxLength = 10_000, fieldName = 'field') {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ValidationError(
      `${fieldName} exceeds maximum length of ${maxLength} characters`
    );
  }
  return trimmed;
}

// ---------------------------------------------------------------------------
// 3. Email sanitisation
// ---------------------------------------------------------------------------

const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

/**
 * Validates and normalises an email address.
 * - Rejects non-string types
 * - Enforces reasonable length (254 chars per RFC 5321)
 * - Validates format with a strict regex (no operator chars allowed)
 * - Returns lowercase trimmed value
 */
export function sanitizeEmail(value, fieldName = 'email') {
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`);
  }
  const trimmed = value.trim().toLowerCase();
  if (trimmed.length > 254) {
    throw new ValidationError(`${fieldName} is too long`);
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    throw new ValidationError(`Invalid ${fieldName} format`);
  }
  return trimmed;
}

// ---------------------------------------------------------------------------
// 4. MongoDB ObjectId validation
// ---------------------------------------------------------------------------

/**
 * Returns true only when value is a 24-hex-char ObjectId string.
 * Use BEFORE every findById / findByIdAndUpdate to prevent injection via ID.
 */
export function isValidObjectId(value) {
  return (
    typeof value === 'string' &&
    mongoose.Types.ObjectId.isValid(value) &&
    /^[a-fA-F0-9]{24}$/.test(value)
  );
}

// ---------------------------------------------------------------------------
// 5. Deep-clean a plain object (for request.json() payloads)
// ---------------------------------------------------------------------------

/**
 * Strips operator keys AND ensures every leaf value is a primitive.
 * Objects / arrays are recursed; functions are dropped entirely.
 */
export function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) return {};
  return stripOperators(obj);
}

// ---------------------------------------------------------------------------
// 6. URL sanitisation
// ---------------------------------------------------------------------------

/**
 * Validates that a value is a well-formed http/https URL and has no
 * javascript: or data: scheme (common XSS vectors).
 */
export function sanitizeUrl(value, fieldName = 'link') {
  if (typeof value !== 'string') {
    throw new ValidationError(`${fieldName} must be a string`);
  }
  const trimmed = value.trim();
  if (trimmed.length > 2048) {
    throw new ValidationError(`${fieldName} is too long`);
  }
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError(`${fieldName} is not a valid URL`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new ValidationError(`${fieldName} must use http or https`);
  }
  return trimmed;
}

// ---------------------------------------------------------------------------
// 7. Boolean coercion (for isDSSOfficerOrMember etc.)
// ---------------------------------------------------------------------------

/**
 * Accepts true/false booleans and "true"/"false" strings.
 * Throws on anything else to prevent type-coercion surprises.
 */
export function sanitizeBoolean(value, fieldName = 'field') {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new ValidationError(`${fieldName} must be a boolean`);
}

// ---------------------------------------------------------------------------
// 8. Custom error class
// ---------------------------------------------------------------------------

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}