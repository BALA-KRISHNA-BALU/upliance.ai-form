import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Typography,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Divider
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { updateField, setEditingField } from '../../store/formBuilderSlice';
import { FormField, ValidationRule, SelectOption } from '../../types/form';

const FieldConfig: React.FC = () => {
  const dispatch = useDispatch();
  const editingField = useSelector((state: RootState) => state.formBuilder.editingField);
  
  const [localField, setLocalField] = useState<FormField | null>(null);
  const [newOption, setNewOption] = useState({ value: '', label: '' });

  useEffect(() => {
    if (editingField) {
      setLocalField({ ...editingField });
    }
  }, [editingField]);

  const handleClose = () => {
    dispatch(setEditingField(null));
    setLocalField(null);
  };

  const handleSave = () => {
    if (localField) {
      dispatch(updateField(localField));
      handleClose();
    }
  };

  const handleFieldChange = (field: keyof FormField, value: any) => {
    if (localField) {
      setLocalField({
        ...localField,
        [field]: value
      });
    }
  };

  const addValidationRule = (type: ValidationRule['type']) => {
    if (!localField) return;

    const newRule: ValidationRule = {
      type,
      message: getDefaultMessage(type),
      value: type === 'minLength' ? 1 : type === 'maxLength' ? 100 : undefined
    };

    setLocalField({
      ...localField,
      validationRules: [...localField.validationRules, newRule]
    });
  };

  const removeValidationRule = (index: number) => {
    if (!localField) return;
    
    const updatedRules = localField.validationRules.filter((_, i) => i !== index);
    setLocalField({
      ...localField,
      validationRules: updatedRules
    });
  };

  const updateValidationRule = (index: number, field: keyof ValidationRule, value: any) => {
    if (!localField) return;

    const updatedRules = localField.validationRules.map((rule, i) => {
      if (i === index) {
        return { ...rule, [field]: value };
      }
      return rule;
    });

    setLocalField({
      ...localField,
      validationRules: updatedRules
    });
  };

  const addOption = () => {
    if (!localField || !newOption.value || !newOption.label) return;

    const updatedOptions = [...(localField.options || []), newOption];
    setLocalField({
      ...localField,
      options: updatedOptions
    });
    setNewOption({ value: '', label: '' });
  };

  const removeOption = (index: number) => {
    if (!localField) return;

    const updatedOptions = localField.options?.filter((_, i) => i !== index) || [];
    setLocalField({
      ...localField,
      options: updatedOptions
    });
  };

  const updateOption = (index: number, field: keyof SelectOption, value: string) => {
    if (!localField) return;

    const updatedOptions = localField.options?.map((option, i) => {
      if (i === index) {
        return { ...option, [field]: value };
      }
      return option;
    }) || [];

    setLocalField({
      ...localField,
      options: updatedOptions
    });
  };

  const getDefaultMessage = (type: ValidationRule['type']): string => {
    switch (type) {
      case 'required': return 'This field is required';
      case 'minLength': return 'Minimum length not met';
      case 'maxLength': return 'Maximum length exceeded';
      case 'email': return 'Invalid email format';
      case 'password': return 'Password must be at least 8 characters with a number';
      default: return 'Validation failed';
    }
  };

  const availableValidationTypes = ['minLength', 'maxLength', 'email', 'password'].filter(
    type => !localField?.validationRules.some(rule => rule.type === type)
  );

  if (!editingField || !localField) return null;

  const needsOptions = ['select', 'radio', 'checkbox'].includes(localField.type);

  return (
    <Dialog open={true} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Configure Field: {localField.type.toUpperCase()}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1 }}>
          {/* Basic Configuration */}
          <TextField
            label="Field Label"
            value={localField.label}
            onChange={(e) => handleFieldChange('label', e.target.value)}
            fullWidth
            required
          />

          <FormControlLabel
            control={
              <Switch
                checked={localField.required}
                onChange={(e) => handleFieldChange('required', e.target.checked)}
              />
            }
            label="Required Field"
          />

          <TextField
            label="Default Value"
            value={localField.defaultValue || ''}
            onChange={(e) => handleFieldChange('defaultValue', e.target.value)}
            fullWidth
            helperText="This value will be pre-filled when the form loads"
          />

          {/* Options for Select, Radio, Checkbox */}
          {needsOptions && (
            <Box>
              <Typography variant="h6" gutterBottom>Field Options</Typography>
              
              {/* Add new option */}
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="Option Value"
                  value={newOption.value}
                  onChange={(e) => setNewOption({ ...newOption, value: e.target.value })}
                  size="small"
                  sx={{ flex: 1 }}
                />
                <TextField
                  label="Option Label"
                  value={newOption.label}
                  onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
                  size="small"
                  sx={{ flex: 1 }}
                />
                <Button
                  onClick={addOption}
                  startIcon={<AddIcon />}
                  disabled={!newOption.value || !newOption.label}
                  variant="outlined"
                >
                  Add
                </Button>
              </Box>
              
              {/* Existing options */}
              {localField.options && localField.options.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {localField.options.map((option, index) => (
                    <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <TextField
                        label="Value"
                        value={option.value}
                        onChange={(e) => updateOption(index, 'value', e.target.value)}
                        size="small"
                        sx={{ flex: 1 }}
                      />
                      <TextField
                        label="Label"
                        value={option.label}
                        onChange={(e) => updateOption(index, 'label', e.target.value)}
                        size="small"
                        sx={{ flex: 1 }}
                      />
                      <IconButton
                        onClick={() => removeOption(index)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No options added yet. Add at least one option for this field type.
                </Typography>
              )}
            </Box>
          )}

          <Divider />

          {/* Validation Rules */}
          <Box>
            <Typography variant="h6" gutterBottom>Validation Rules</Typography>
            
            {availableValidationTypes.length > 0 && (
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Add Validation Rule</InputLabel>
                <Select
                  value=""
                  onChange={(e) => addValidationRule(e.target.value as ValidationRule['type'])}
                  label="Add Validation Rule"
                >
                  {availableValidationTypes.map(type => (
                    <MenuItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1).replace(/([A-Z])/g, ' $1')}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {localField.validationRules.length > 0 ? (
              localField.validationRules.map((rule, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
                  <Chip 
                    label={rule.type} 
                    variant="outlined" 
                    sx={{ minWidth: 100 }}
                  />
                  
                  {(rule.type === 'minLength' || rule.type === 'maxLength') && (
                    <TextField
                      label="Length"
                      type="number"
                      value={rule.value || ''}
                      onChange={(e) => updateValidationRule(index, 'value', parseInt(e.target.value) || 0)}
                      size="small"
                      sx={{ width: 100 }}
                      inputProps={{ min: 0 }}
                    />
                  )}
                  
                  <TextField
                    label="Error Message"
                    value={rule.message}
                    onChange={(e) => updateValidationRule(index, 'message', e.target.value)}
                    size="small"
                    sx={{ flexGrow: 1 }}
                  />
                  
                  <IconButton
                    onClick={() => removeValidationRule(index)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No validation rules added. The field will only be validated for the required constraint if enabled.
              </Typography>
            )}
          </Box>

          {localField.isDerived && (
            <Box sx={{ bgcolor: 'info.light', p: 2, borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                🔄 This is a derived field
              </Typography>
              <Typography variant="body2">
                This field's value is automatically calculated based on other fields. 
                Users cannot directly edit it, and default values are ignored.
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button 
          onClick={handleSave} 
          variant="contained"
          disabled={!localField.label.trim() || (needsOptions && (!localField.options || localField.options.length === 0))}
        >
          Save Field
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FieldConfig;