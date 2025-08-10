import { FormSchema } from '../types/form';

const FORMS_STORAGE_KEY = 'upliance_forms';

export const saveFormsToStorage = (forms: FormSchema[]): void => {
  try {
    const serializedForms = JSON.stringify(forms);
    localStorage.setItem(FORMS_STORAGE_KEY, serializedForms);
  } catch (error) {
    console.error('Error saving forms to localStorage:', error);
  }
};

export const loadFormsFromStorage = (): FormSchema[] => {
  try {
    const serializedForms = localStorage.getItem(FORMS_STORAGE_KEY);
    if (!serializedForms) return [];
    
    const forms = JSON.parse(serializedForms);
    // Convert date strings back to Date objects
    return forms.map((form: any) => ({
      ...form,
      createdAt: new Date(form.createdAt)
    }));
  } catch (error) {
    console.error('Error loading forms from localStorage:', error);
    return [];
  }
};

export const saveFormSchema = (form: FormSchema): void => {
  const existingForms = loadFormsFromStorage();
  const updatedForms = [...existingForms, form];
  saveFormsToStorage(updatedForms);
};

export const deleteFormSchema = (formId: string): void => {
  const existingForms = loadFormsFromStorage();
  const updatedForms = existingForms.filter(form => form.id !== formId);
  saveFormsToStorage(updatedForms);
};