import { configureStore } from '@reduxjs/toolkit';
import formBuilderReducer from './formBuilderSlice';
import formsReducer from './formsSlice';

export const store = configureStore({
  reducer: {
    formBuilder: formBuilderReducer,
    forms: formsReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['forms/saveForm'],
        ignoredActionsPaths: ['meta.arg', 'payload.timestamp'],
        ignoredPaths: ['forms.savedForms.createdAt']
      }
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;