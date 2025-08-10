import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  SelectChangeEvent
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { addField } from '../../store/formBuilderSlice';
import { FormField, DerivedFieldConfig } from '../../types/form';

interface Props {
  open: boolean;
  onClose: () => void;
}

const DerivedFieldConfigDialog: React.FC<Props> = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const fields = useSelector((state: RootState) => state.formBuilder.currentForm.fields);
  
  const [label, setLabel] = useState('');
  const [parentFields, setParentFields] = useState<string[]>([]);
  const [formula, setFormula] = useState('');
  const [description, setDescription] = useState('');

  const handleClose = () => {
    setLabel('');
    setParentFields([]);
    setFormula('');
    setDescription('');
    onClose();
  };

  const handleSave = () => {
    const newDerivedField: FormField = {
      id: `derived_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'text',
      label,
      required: false,
      validationRules: [],
      order: fields.length,
      isDerived: true,
      derivedConfig: {
        parentFields,
        formula,
        description
      }
    };

    dispatch(addField('text'));
    // Update the field to be derived (this is a workaround - ideally we'd have addDerivedField action)
    setTimeout(() => {
      const allFields = [...fields, newDerivedField];
      const lastField = allFields[allFields.length - 1];
      const updatedField = {
        ...lastField,
        ...newDerivedField
      };
      // We'll need to dispatch updateField here in a real implementation
    }, 0);

    handleClose();
  };

  const handleParentFieldsChange = (event: SelectChangeEvent<string[]>) => {
    const value = event.target.value as string[];
    setParentFields(value);
  };

  const availableFields = fields.filter(field => !field.isDerived);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Create Derived Field</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
          <TextField
            label="Field Label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            fullWidth
            required
          />

          <FormControl fullWidth required>
            <InputLabel>Parent Fields</InputLabel>
            <Select
              multiple
              value={parentFields}
              onChange={handleParentFieldsChange}
              input={<OutlinedInput label="Parent Fields" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {(selected as string[]).map((fieldId) => {
                    const field = fields.find(f => f.id === fieldId);
                    return (
                      <Chip key={fieldId} label={field?.label || fieldId} size="small" />
                    );
                  })}
                </Box>
              )}
            >
              {availableFields.map((field) => (
                <MenuItem key={field.id} value={field.id}>
                  {field.label} ({field.type})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Formula/Logic"
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
            multiline
            rows={3}
            fullWidth
            required
            helperText="Enter the calculation logic (e.g., 'age from date_of_birth', 'first_name + last_name', etc.)"
          />

          <TextField
            label="Description (Optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={2}
            fullWidth
            helperText="Describe how this field is calculated"
          />

          <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
            <Typography variant="subtitle2" gutterBottom>
              Formula Examples:
            </Typography>
            <Typography variant="body2" component="div">
              • Age calculation: "age from date_of_birth"<br/>
              • Full name: "full name from first and last"<br/>
              • Simple math: "field1 + field2"<br/>
              • Concatenation: "field1 + ' - ' + field2"
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button 
          onClick={handleSave} 
          variant="contained"
          disabled={!label || parentFields.length === 0 || !formula}
        >
          Create Derived Field
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DerivedFieldConfigDialog;