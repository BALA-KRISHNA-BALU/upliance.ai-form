export type FieldType = 'text' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date';

export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'email' | 'password';
  value?: number;
  message: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface DerivedFieldConfig {
  parentFields: string[];
  formula: string;
  description?: string;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  defaultValue?: any;
  validationRules: ValidationRule[];
  options?: SelectOption[]; 
  isDerived?: boolean;
  derivedConfig?: DerivedFieldConfig;
  order: number;
}

export interface FormSchema {
  id: string;
  name: string;
  fields: FormField[];
  createdAt: Date;
}

export interface FormBuilderState {
  currentForm: {
    name: string;
    fields: FormField[];
  };
  editingField: FormField | null;
}

export interface FormsState {
  savedForms: FormSchema[];
}

export interface FormValues {
  [fieldId: string]: any;
}

export interface FormErrors {
  [fieldId: string]: string;
}