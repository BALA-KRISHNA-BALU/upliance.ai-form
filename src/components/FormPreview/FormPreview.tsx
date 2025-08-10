import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Alert,
  Divider
} from '@mui/material';
import { Preview as PreviewIcon, Send as SendIcon } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { FormValues, FormErrors } from '../../types/form';
import { validateForm } from '../../utils/validation';
import { updateDerivedFields } from '../../utils/derivedFields';
import DynamicField from './DynamicField';

const FormPreview: React.FC = () => {
  const currentForm = useSelector((state: RootState) => state.formBuilder.currentForm);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Initialize default values
  useEffect(() => {
    const initialValues: FormValues = {};
    currentForm.fields.forEach(field => {
      if (field.defaultValue !== undefined && field.defaultValue !== null) {
        initialValues[field.id] = field.defaultValue;
      }
    });
    setFormValues(initialValues);
  }, [currentForm.fields]);

  useEffect(() => {
    const updatedValues = updateDerivedFields(formValues, currentForm.fields);
    if (JSON.stringify(updatedValues) !== JSON.stringify(formValues)) {
      setFormValues(updatedValues);
    }
  }, [formValues, currentForm.fields]);

  const handleFieldChange = (fieldId: string, value: any) => {
    const newValues = { ...formValues, [fieldId]: value };
    setFormValues(newValues);
    
    if (formErrors[fieldId]) {
      setFormErrors(prev => ({ ...prev, [fieldId]: '' }));
    }
  };

  const handleSubmit = () => {
    const errors = validateForm(formValues, currentForm.fields);
    setFormErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      setSubmitted(true);
      console.log('Form submitted with values:', formValues);
    }
  };

  const handleReset = () => {
    setFormValues({});
    setFormErrors({});
    setSubmitted(false);
  };

  if (currentForm.fields.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <PreviewIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          No Form to Preview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Create a form first using the Form Builder, then come back here to preview how it will look to users.
        </Typography>
      </Paper>
    );
  }

  const sortedFields = [...currentForm.fields].sort((a, b) => a.order - b.order);
  const hasErrors = Object.values(formErrors).some(error => error);

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Form Preview
        </Typography>
        <Typography variant="body1" color="text.secondary">
          This is how your form will appear to end users. All validations and derived fields are active.
        </Typography>
      </Paper>

      <Paper sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          {currentForm.name || 'Untitled Form'}
        </Typography>
        
        <Divider sx={{ mb: 4 }} />

        {submitted && (
          <Alert 
            severity="success" 
            sx={{ mb: 3 }}
            onClose={() => setSubmitted(false)}
          >
            Form submitted successfully! Check the console for submitted values.
          </Alert>
        )}

        <Box component="form" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {sortedFields.map((field) => (
            <DynamicField
              key={field.id}
              field={field}
              value={formValues[field.id]}
              onChange={(value) => handleFieldChange(field.id, value)}
              error={formErrors[field.id]}
            />
          ))}

          <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<SendIcon />}
              onClick={handleSubmit}
              disabled={submitted}
            >
              Submit Form
            </Button>
            
            <Button
              variant="outlined"
              size="large"
              onClick={handleReset}
            >
              Reset
            </Button>
          </Box>

          {hasErrors && (
            <Alert severity="error" sx={{ mt: 3 }}>
              Please fix the errors above before submitting the form.
            </Alert>
          )}
        </Box>

        {window.location.hostname === 'localhost' && (
          <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Debug Info (Development Only)
            </Typography>
            <Typography variant="caption" component="pre" sx={{ fontSize: '0.75rem' }}>
              Form Values: {JSON.stringify(formValues, null, 2)}
              {'\n'}
              Form Errors: {JSON.stringify(formErrors, null, 2)}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default FormPreview;