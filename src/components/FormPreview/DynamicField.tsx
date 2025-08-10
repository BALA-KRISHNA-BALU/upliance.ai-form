import React from 'react';
import {
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
  InputLabel,
  Checkbox,
  FormGroup,
  FormHelperText,
  Box
} from '@mui/material';
import { FormField } from '../../types/form';

interface Props {
  field: FormField;
  value: any;
  onChange: (value: any) => void;
  error?: string;
  disabled?: boolean;
}

const DynamicField: React.FC<Props> = ({ field, value, onChange, error, disabled }) => {
  const renderField = () => {
    switch (field.type) {
      case 'text':
        return (
          <TextField
            fullWidth
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            disabled={disabled || field.isDerived}
            placeholder={field.isDerived ? 'Auto-calculated' : undefined}
          />
        );

      case 'number':
        return (
          <TextField
            fullWidth
            type="number"
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            disabled={disabled || field.isDerived}
            placeholder={field.isDerived ? 'Auto-calculated' : undefined}
          />
        );

      case 'textarea':
        return (
          <TextField
            fullWidth
            multiline
            rows={4}
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            disabled={disabled || field.isDerived}
            placeholder={field.isDerived ? 'Auto-calculated' : undefined}
          />
        );

      case 'select':
        return (
          <FormControl fullWidth error={!!error}>
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              label={field.label}
              required={field.required}
              disabled={disabled || field.isDerived}
            >
              {field.options?.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl component="fieldset" error={!!error} disabled={disabled || field.isDerived}>
            <FormLabel component="legend" required={field.required}>
              {field.label}
            </FormLabel>
            <RadioGroup
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
            >
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio />}
                  label={option.label}
                />
              ))}
            </RadioGroup>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl component="fieldset" error={!!error} disabled={disabled || field.isDerived}>
            <FormLabel component="legend" required={field.required}>
              {field.label}
            </FormLabel>
            <FormGroup>
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option.value}
                  control={
                    <Checkbox
                      checked={Array.isArray(value) && value.includes(option.value)}
                      onChange={(e) => {
                        const currentValues = Array.isArray(value) ? value : [];
                        if (e.target.checked) {
                          onChange([...currentValues, option.value]);
                        } else {
                          onChange(currentValues.filter((v: any) => v !== option.value));
                        }
                      }}
                    />
                  }
                  label={option.label}
                />
              ))}
            </FormGroup>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        );

      case 'date':
        return (
          <TextField
            fullWidth
            type="date"
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            disabled={disabled || field.isDerived}
            InputLabelProps={{
              shrink: true,
            }}
          />
        );

      default:
        return (
          <TextField
            fullWidth
            label={field.label}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            helperText={error}
            required={field.required}
            disabled={disabled || field.isDerived}
          />
        );
    }
  };

  return (
    <Box sx={{ mb: 3 }}>
      {renderField()}
      {field.isDerived && field.derivedConfig?.description && (
        <FormHelperText sx={{ mt: 1, color: 'text.secondary' }}>
          {field.derivedConfig.description}
        </FormHelperText>
      )}
    </Box>
  );
};

export default DynamicField;