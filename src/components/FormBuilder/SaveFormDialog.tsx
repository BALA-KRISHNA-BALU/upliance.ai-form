import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Alert
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { saveForm } from '../../store/formsSlice';
import { clearCurrentForm } from '../../store/formBuilderSlice';
import { FormSchema } from '../../types/form';

interface Props {
  open: boolean;
  onClose: () => void;
}

const SaveFormDialog: React.FC<Props> = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const currentForm = useSelector((state: RootState) => state.formBuilder.currentForm);
  const existingForms = useSelector((state: RootState) => state.forms.savedForms);
  
  const [formName, setFormName] = useState(currentForm.name || '');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!formName.trim()) {
      setError('Form name is required');
      return;
    }

    if (currentForm.fields.length === 0) {
      setError('Form must have at least one field');
      return;
    }

    const nameExists = existingForms.some(form => 
      form.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setError('A form with this name already exists');
      return;
    }

    const formSchema: FormSchema = {
      id: `form_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: formName.trim(),
      fields: currentForm.fields,
      createdAt: new Date()
    };

    dispatch(saveForm(formSchema));
    dispatch(clearCurrentForm());
    
    setFormName('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Save Form</DialogTitle>
      <DialogContent>
        <TextField
          label="Form Name"
          value={formName}
          onChange={(e) => {
            setFormName(e.target.value);
            setError('');
          }}
          fullWidth
          margin="normal"
          required
          error={!!error}
          helperText={error}
        />
        
        {currentForm.fields.length > 0 && (
          <Alert severity="info" sx={{ mt: 2 }}>
            This form has {currentForm.fields.length} field(s) and will be saved to localStorage.
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button 
          onClick={handleSave} 
          variant="contained"
          disabled={!formName.trim() || currentForm.fields.length === 0}
        >
          Save Form
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SaveFormDialog;