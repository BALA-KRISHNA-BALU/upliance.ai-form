import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormField, FormBuilderState, FieldType, ValidationRule, SelectOption } from '../types/form';

const initialState: FormBuilderState = {
  currentForm: {
    name: '',
    fields: []
  },
  editingField: null
};

const formBuilderSlice = createSlice({
  name: 'formBuilder',
  initialState,
  reducers: {
    setFormName: (state, action: PayloadAction<string>) => {
      state.currentForm.name = action.payload;
    },
    
    addField: (state, action: PayloadAction<FieldType>) => {
      const newField: FormField = {
        id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: action.payload,
        label: `${action.payload.charAt(0).toUpperCase() + action.payload.slice(1)} Field`,
        required: false,
        validationRules: [],
        order: state.currentForm.fields.length,
        isDerived: false
      };
      
      if (action.payload === 'select' || action.payload === 'radio' || action.payload === 'checkbox') {
        newField.options = [
          { value: 'option1', label: 'Option 1' },
          { value: 'option2', label: 'Option 2' }
        ];
      }
      
      state.currentForm.fields.push(newField);
    },
    
    updateField: (state, action: PayloadAction<FormField>) => {
      const index = state.currentForm.fields.findIndex(field => field.id === action.payload.id);
      if (index !== -1) {
        state.currentForm.fields[index] = action.payload;
      }
    },
    
    deleteField: (state, action: PayloadAction<string>) => {
      state.currentForm.fields = state.currentForm.fields.filter(field => field.id !== action.payload);
      // Update order of remaining fields
      state.currentForm.fields.forEach((field, index) => {
        field.order = index;
      });
    },
    
    reorderFields: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      const { fromIndex, toIndex } = action.payload;
      const fields = [...state.currentForm.fields];
      const [movedField] = fields.splice(fromIndex, 1);
      fields.splice(toIndex, 0, movedField);
      
      // Update order property
      fields.forEach((field, index) => {
        field.order = index;
      });
      
      state.currentForm.fields = fields;
    },
    
    setEditingField: (state, action: PayloadAction<FormField | null>) => {
      state.editingField = action.payload;
    },
    
    clearCurrentForm: (state) => {
      state.currentForm = {
        name: '',
        fields: []
      };
      state.editingField = null;
    },
    
    loadFormForEdit: (state, action: PayloadAction<{ name: string; fields: FormField[] }>) => {
      state.currentForm = action.payload;
      state.editingField = null;
    }
  }
});

export const {
  setFormName,
  addField,
  updateField,
  deleteField,
  reorderFields,
  setEditingField,
  clearCurrentForm,
  loadFormForEdit
} = formBuilderSlice.actions;

export default formBuilderSlice.reducer;