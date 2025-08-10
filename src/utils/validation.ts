import { ValidationRule, FormField } from '../types/form';

export const validateField = (value: any, field: FormField): string | null => {
  const { validationRules, required } = field;

  // Check required validation first
  if (required && (value === null || value === undefined || value === '')) {
    return `${field.label} is required`;
  }

  // If field is empty and not required, skip other validations
  if (!required && (value === null || value === undefined || value === '')) {
    return null;
  }

  // Apply other validation rules
  for (const rule of validationRules) {
    const error = validateRule(value, rule);
    if (error) return error;
  }

  return null;
};

const validateRule = (value: any, rule: ValidationRule): string | null => {
  switch (rule.type) {
    case 'minLength':
      if (typeof value === 'string' && rule.value && value.length < rule.value) {
        return rule.message;
      }
      break;
    
    case 'maxLength':
      if (typeof value === 'string' && rule.value && value.length > rule.value) {
        return rule.message;
      }
      break;
    
    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (typeof value === 'string' && !emailRegex.test(value)) {
        return rule.message;
      }
      break;
    
    case 'password':
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
      if (typeof value === 'string' && !passwordRegex.test(value)) {
        return rule.message;
      }
      break;
    
    default:
      break;
  }
  
  return null;
};

export const validateForm = (values: { [key: string]: any }, fields: FormField[]): { [key: string]: string } => {
  const errors: { [key: string]: string } = {};
  
  fields.forEach(field => {
    if (!field.isDerived) {
      const error = validateField(values[field.id], field);
      if (error) {
        errors[field.id] = error;
      }
    }
  });
  
  return errors;
};