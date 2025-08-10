import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  IconButton,
  Fab,
  Chip,
  Divider,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
  Save as SaveIcon,
  Functions as FunctionsIcon
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import {
  addField,
  deleteField,
  setEditingField,
  reorderFields
} from '../../store/formBuilderSlice';
import { FieldType, FormField } from '../../types/form';
import FieldConfig from './FieldConfig';
import DerivedFieldConfig from './DerivedFieldConfig';
import SaveFormDialog from './SaveFormDialog';

const FormBuilder: React.FC = () => {
  const dispatch = useDispatch();
  const currentForm = useSelector((state: RootState) => state.formBuilder.currentForm);
  
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showDerivedDialog, setShowDerivedDialog] = useState(false);
  const [draggedField, setDraggedField] = useState<string | null>(null);

  const fieldTypes: { type: FieldType; label: string; icon: string }[] = [
    { type: 'text', label: 'Text', icon: '📝' },
    { type: 'number', label: 'Number', icon: '🔢' },
    { type: 'textarea', label: 'Textarea', icon: '📄' },
    { type: 'select', label: 'Select', icon: '📋' },
    { type: 'radio', label: 'Radio', icon: '🔘' },
    { type: 'checkbox', label: 'Checkbox', icon: '☑️' },
    { type: 'date', label: 'Date', icon: '📅' }
  ];

  const handleAddField = (type: FieldType) => {
    dispatch(addField(type));
  };

  const handleEditField = (field: FormField) => {
    dispatch(setEditingField(field));
  };

  const handleDeleteField = (fieldId: string) => {
    dispatch(deleteField(fieldId));
  };

  const handleDragStart = (fieldId: string) => {
    setDraggedField(fieldId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    
    if (!draggedField || draggedField === targetFieldId) return;

    const fromIndex = currentForm.fields.findIndex(f => f.id === draggedField);
    const toIndex = currentForm.fields.findIndex(f => f.id === targetFieldId);

    if (fromIndex !== -1 && toIndex !== -1) {
      dispatch(reorderFields({ fromIndex, toIndex }));
    }

    setDraggedField(null);
  };

  const sortedFields = [...currentForm.fields].sort((a, b) => a.order - b.order);

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Form Builder
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Create dynamic forms with custom fields, validations, and derived fields.
        </Typography>

        {/* Field Type Buttons */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Add Fields
          </Typography>
          <Grid container spacing={2}>
            {fieldTypes.map((fieldType) => (
              <Grid item xs={6} sm={4} md={3} key={fieldType.type}>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => handleAddField(fieldType.type)}
                  startIcon={<span>{fieldType.icon}</span>}
                  sx={{ height: 60, flexDirection: 'column', gap: 0.5 }}
                >
                  {fieldType.label}
                </Button>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 3 }}>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => setShowDerivedDialog(true)}
            startIcon={<FunctionsIcon />}
            disabled={currentForm.fields.length === 0}
          >
            Add Derived Field
          </Button>
          {currentForm.fields.length === 0 && (
            <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
              Add regular fields first before creating derived fields
            </Typography>
          )}
        </Box>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Form Fields ({sortedFields.length})
        </Typography>

        {sortedFields.length === 0 ? (
          <Alert severity="info">
            No fields added yet. Use the buttons above to add fields to your form.
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {sortedFields.map((field, index) => (
              <Card
                key={field.id}
                sx={{
                  cursor: 'move',
                  transition: 'all 0.2s',
                  '&:hover': { boxShadow: 3 }
                }}
                draggable
                onDragStart={() => handleDragStart(field.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, field.id)}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <DragIcon color="action" />
                  
                  <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="subtitle1">
                        {field.label}
                      </Typography>
                      <Chip 
                        label={field.type} 
                        size="small" 
                        variant="outlined"
                      />
                      {field.required && (
                        <Chip 
                          label="Required" 
                          size="small" 
                          color="error" 
                          variant="outlined" 
                        />
                      )}
                      {field.isDerived && (
                        <Chip 
                          label="Derived" 
                          size="small" 
                          color="secondary" 
                          variant="outlined" 
                        />
                      )}
                    </Box>
                    
                    {field.validationRules.length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        Validations: {field.validationRules.map(r => r.type).join(', ')}
                      </Typography>
                    )}
                    
                    {field.isDerived && field.derivedConfig && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Formula: {field.derivedConfig.formula}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      onClick={() => handleEditField(field)}
                      color="primary"
                      size="small"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteField(field.id)}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Paper>

      {sortedFields.length > 0 && (
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 24, right: 24 }}
          onClick={() => setShowSaveDialog(true)}
        >
          <SaveIcon />
        </Fab>
      )}

      <FieldConfig />
      <DerivedFieldConfig
        open={showDerivedDialog}
        onClose={() => setShowDerivedDialog(false)}
      />
      <SaveFormDialog
        open={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
      />
    </Box>
  );
};

export default FormBuilder;