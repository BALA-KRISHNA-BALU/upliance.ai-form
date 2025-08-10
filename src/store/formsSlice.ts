import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FormSchema, FormsState } from '../types/form';
import { loadFormsFromStorage, saveFormsToStorage } from '../utils/localStorage';

const initialState: FormsState = {
  savedForms: loadFormsFromStorage()
};

const formsSlice = createSlice({
  name: 'forms',
  initialState,
  reducers: {
    saveForm: (state, action: PayloadAction<FormSchema>) => {
      const existingIndex = state.savedForms.findIndex(form => form.id === action.payload.id);
      
      if (existingIndex !== -1) {
        state.savedForms[existingIndex] = action.payload;
      } else {
        state.savedForms.push(action.payload);
      }
      
      saveFormsToStorage(state.savedForms);
    },
    
    deleteForm: (state, action: PayloadAction<string>) => {
      state.savedForms = state.savedForms.filter(form => form.id !== action.payload);
      saveFormsToStorage(state.savedForms);
    },
    
    loadForms: (state) => {
      state.savedForms = loadFormsFromStorage();
    }
  }
});

export const { saveForm, deleteForm, loadForms } = formsSlice.actions;
export default formsSlice.reducer;