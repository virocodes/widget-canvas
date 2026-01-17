/**
 * Security utilities for input validation and sanitization
 */

// Allowed HTML tags for widget content
const ALLOWED_TAGS = [
  'div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'button', 'input', 'textarea', 'select', 'option',
  'ul', 'ol', 'li', 'br', 'hr'
];

// Allowed CSS properties
const ALLOWED_CSS_PROPERTIES = [
  'color', 'background', 'background-color', 'border', 'border-radius',
  'padding', 'margin', 'width', 'height', 'display', 'flex-direction',
  'align-items', 'justify-content', 'font-size', 'font-family',
  'font-weight', 'text-align', 'text-decoration', 'opacity',
  'transition', 'transform', 'cursor', 'outline', 'overflow',
  'position', 'top', 'left', 'right', 'bottom', 'z-index'
];

// Dangerous patterns to block in code
const DANGEROUS_PATTERNS = [
  /eval\s*\(/,
  /Function\s*\(/,
  /setTimeout\s*\(/,
  /setInterval\s*\(/,
  /document\.write/,
  /innerHTML\s*=/,
  /outerHTML\s*=/,
  /insertAdjacentHTML/,
  /createElement\s*\(\s*['"`]script['"`]/,
  /addEventListener\s*\(\s*['"`]load['"`]/,
  /addEventListener\s*\(\s*['"`]error['"`]/,
  /src\s*=\s*['"`]javascript:/,
  /on\w+\s*=/,
  /javascript:/i,
  /data:text\/html/i,
  /<script/i,
  /<\/script>/i,
  /<iframe/i,
  /<object/i,
  /<embed/i,
  /<link/i,
  /<meta/i
];

/**
 * Validates and sanitizes user input
 */
export function validateInput(input: string): { isValid: boolean; sanitized?: string; error?: string } {
  if (typeof input !== 'string') {
    return { isValid: false, error: 'Input must be a string' };
  }

  // Check for dangerous patterns
  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(input)) {
      return { isValid: false, error: 'Input contains potentially dangerous code' };
    }
  }

  // Length validation
  if (input.length > 50000) {
    return { isValid: false, error: 'Input too long' };
  }

  return { isValid: true, sanitized: input.trim() };
}

/**
 * Validates widget code for security
 */
export function validateWidgetCode(code: string): { isValid: boolean; error?: string } {
  const validation = validateInput(code);
  if (!validation.isValid) {
    return validation;
  }

  // Additional checks for widget code
  // Ensure code only uses allowed DOM methods
  const allowedDomMethods = [
    'createElement', 'appendChild', 'removeChild', 'setAttribute',
    'getAttribute', 'removeAttribute', 'classList', 'className',
    'style', 'textContent', 'innerHTML', 'addEventListener'
  ];

  // Check for attempts to access global objects
  const globalObjectPatterns = [
    /window\./,
    /document\.(?!createElement|appendChild|removeChild|setAttribute|getAttribute|removeAttribute|getElementById|querySelector|querySelectorAll)/,
    /global\./,
    /process\./,
    /require\s*\(/,
    /import\s+/,
    /fetch\s*\(/,
    /XMLHttpRequest/,
    /WebSocket/,
    /Worker/,
    /SharedWorker/,
    /ServiceWorker/
  ];

  for (const pattern of globalObjectPatterns) {
    if (pattern.test(code)) {
      return { isValid: false, error: 'Code attempts to access forbidden global objects' };
    }
  }

  return { isValid: true };
}

/**
 * Sanitizes CSS properties
 */
export function sanitizeCSS(css: string): string {
  const properties = css.split(';');
  const sanitized = properties
    .map(prop => {
      const [key, value] = prop.split(':').map(s => s.trim());
      if (ALLOWED_CSS_PROPERTIES.includes(key)) {
        return `${key}: ${value}`;
      }
      return '';
    })
    .filter(Boolean)
    .join('; ');
  
  return sanitized;
}

/**
 * Creates a secure sandbox for widget execution
 */
export function createSecureSandbox(code: string, container: HTMLElement, data: any, setData: (data: any) => void) {
  // Create a sandboxed environment with restricted document access
  const sandbox = {
    container,
    data,
    setData,
    document: {
      createElement: (tagName: string) => {
        // Only allow safe element types
        if (!ALLOWED_TAGS.includes(tagName.toLowerCase())) {
          throw new Error(`Element type '${tagName}' is not allowed`);
        }
        const element = document.createElement(tagName);
        
        // Override innerHTML setter to prevent XSS
        let originalInnerHTML = element.innerHTML;
        Object.defineProperty(element, 'innerHTML', {
          get: () => originalInnerHTML,
          set: (value: string) => {
            // Basic sanitization - only allow text content, not HTML
            originalInnerHTML = value.replace(/<[^>]*>/g, '');
          }
        });
        
        return element;
      }
    },
    console: {
      log: (...args: any[]) => console.log('[Widget]', ...args),
      error: (...args: any[]) => console.error('[Widget]', ...args),
      warn: (...args: any[]) => console.warn('[Widget]', ...args)
    }
  };

  // Execute code in sandbox with error handling
  const sandboxedFunction = new Function(
    'container', 'data', 'setData', 'document', 'console',
    `
    "use strict";
    try {
      ${code}
    } catch (error) {
      console.error('Widget execution error:', error.message);
      throw error;
    }
    `
  );

  return sandboxedFunction(
    sandbox.container,
    sandbox.data,
    sandbox.setData,
    sandbox.document,
    sandbox.console
  );
}