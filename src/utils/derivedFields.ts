import { FormField, FormValues } from '../types/form';

export const calculateDerivedValue = (
  derivedField: FormField,
  formValues: FormValues,
  allFields: FormField[]
): any => {
  if (!derivedField.isDerived || !derivedField.derivedConfig) {
    return derivedField.defaultValue || '';
  }

  const { parentFields, formula } = derivedField.derivedConfig;

  try {
    const parentValues: { [key: string]: any } = {};
    parentFields.forEach(fieldId => {
      const field = allFields.find(f => f.id === fieldId);
      if (field) {
        parentValues[field.label.toLowerCase().replace(/\s+/g, '_')] = formValues[fieldId] || '';
      }
    });

    return evaluateFormula(formula, parentValues, formValues, allFields);
  } catch (error) {
    console.error('Error calculating derived field:', error);
    return '';
  }
};

const evaluateFormula = (
  formula: string,
  parentValues: { [key: string]: any },
  formValues: FormValues,
  allFields: FormField[]
): any => {
  if (formula.toLowerCase().includes('age') && formula.toLowerCase().includes('date')) {
    const dobField = allFields.find(f => 
      f.type === 'date' && 
      (f.label.toLowerCase().includes('birth') || f.label.toLowerCase().includes('dob'))
    );
    
    if (dobField && formValues[dobField.id]) {
      const birthDate = new Date(formValues[dobField.id]);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        return age - 1;
      }
      return age;
    }
  }

  if (formula.toLowerCase().includes('full') && formula.toLowerCase().includes('name')) {
    const firstNameField = allFields.find(f => f.label.toLowerCase().includes('first'));
    const lastNameField = allFields.find(f => f.label.toLowerCase().includes('last'));
    
    const firstName = firstNameField ? formValues[firstNameField.id] || '' : '';
    const lastName = lastNameField ? formValues[lastNameField.id] || '' : '';
    
    return `${firstName} ${lastName}`.trim();
  }

  if (formula.includes('+') || formula.includes('-') || formula.includes('*') || formula.includes('/')) {
    try {
      let evaluatedFormula = formula;
      Object.entries(parentValues).forEach(([key, value]) => {
        const numValue = typeof value === 'string' ? parseFloat(value) || 0 : value || 0;
        evaluatedFormula = evaluatedFormula.replace(new RegExp(`\\b${key}\\b`, 'g'), numValue.toString());
      });
      
    
      return eval(evaluatedFormula);
    } catch {
      return 0;
    }
  }

  const firstParentValue = Object.values(parentValues)[0];
  return firstParentValue || '';
};

export const updateDerivedFields = (
  formValues: FormValues,
  allFields: FormField[]
): FormValues => {
  const updatedValues = { ...formValues };
  
  const derivedFields = allFields.filter(field => field.isDerived);
  
  derivedFields.forEach(derivedField => {
    updatedValues[derivedField.id] = calculateDerivedValue(
      derivedField,
      updatedValues,
      allFields
    );
  });
  
  return updatedValues;
};