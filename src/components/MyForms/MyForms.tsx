import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Chip,
  IconButton,
  Alert
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../../store';
import { deleteForm } from '../../store/formsSlice';
import { loadFormForEdit } from '../../store/formBuilderSlice';
import { FormSchema } from '../../types/form';

const MyForms: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const savedForms = useSelector((state: RootState) => state.forms.savedForms);

  const handlePreviewForm = (form: FormSchema) => {
    dispatch(loadFormForEdit({ name: form.name, fields: form.fields }));
    navigate('/preview');
  };

  const handleEditForm = (form: FormSchema) => {
    dispatch(loadFormForEdit({ name: form.name, fields: form.fields }));
    navigate('/create');
  };

  const handleDeleteForm = (formId: string) => {
    if (window.confirm('Are you sure you want to delete this form?')) {
      dispatch(deleteForm(formId));
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  const getFieldTypeCount = (form: FormSchema) => {
    const typeCounts: { [key: string]: number } = {};
    form.fields.forEach(field => {
      typeCounts[field.type] = (typeCounts[field.type] || 0) + 1;
    });
    return typeCounts;
  };

  if (savedForms.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <DescriptionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          No Saved Forms
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          You haven't saved any forms yet. Create your first form using the Form Builder.
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate('/create')}
          sx={{ mt: 2 }}
        >
          Create Your First Form
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          My Forms
        </Typography>
        <Typography variant="body1" color="text.secondary">
          All your saved forms are stored locally in your browser. Click on any form to preview it.
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {savedForms.map((form) => {
          const fieldTypeCounts = getFieldTypeCount(form);
          const derivedFieldsCount = form.fields.filter(f => f.isDerived).length;
          
          return (
            <Grid item xs={12} md={6} lg={4} key={form.id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  '&:hover': { boxShadow: 4 }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom noWrap>
                    {form.name}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Created: {formatDate(form.createdAt)}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>{form.fields.length}</strong> fields total
                    {derivedFieldsCount > 0 && (
                      <>
                        {' • '}
                        <strong>{derivedFieldsCount}</strong> derived
                      </>
                    )}
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {Object.entries(fieldTypeCounts).map(([type, count]) => (
                      <Chip
                        key={type}
                        label={`${type}: ${count}`}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.7rem' }}
                      />
                    ))}
                  </Box>
                </CardContent>

                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Button
                    startIcon={<VisibilityIcon />}
                    onClick={() => handlePreviewForm(form)}
                    size="small"
                  >
                    Preview
                  </Button>

                  <Box>
                    <IconButton
                      onClick={() => handleEditForm(form)}
                      color="primary"
                      size="small"
                      title="Edit Form"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteForm(form.id)}
                      color="error"
                      size="small"
                      title="Delete Form"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Alert severity="info" sx={{ mt: 3 }}>
        <strong>Note:</strong> Forms are saved in your browser's localStorage. 
        They will be lost if you clear your browser data.
      </Alert>
    </Box>
  );
};

export default MyForms;