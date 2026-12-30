import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import {
  getActiveSkills,
  getCitiesByCountry,
  getCountries,
  getEmployeeById,
  updateEmployee,
} from '../api/employeeApi.js';
import EmployeeForm from '../components/EmployeeForm.jsx';
import {
  buildEmployeePayload,
  INITIAL_EMPLOYEE_FORM,
  mapEmployeeToForm,
  validateEmployeeForm,
} from '../utils/employeeValidation.js';

export default function EmployeeEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  const [values, setValues] = useState(INITIAL_EMPLOYEE_FORM);
  const [errors, setErrors] = useState({});
  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  useEffect(() => {
    let cancelled = false;

    Promise.all([getCountries(), getActiveSkills(), getEmployeeById(id)])
      .then(async ([countryList, skillList, employee]) => {
        if (cancelled) {
          return;
        }
        setCountries(Array.isArray(countryList) ? countryList : []);
        setSkills(Array.isArray(skillList) ? skillList : []);
        setValues(mapEmployeeToForm(employee));

        if (employee?.countryId && !employee.otherCity) {
          const cityList = await getCitiesByCountry(employee.countryId);
          if (!cancelled) {
            setCities(Array.isArray(cityList) ? cityList : []);
          }
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(error.message || 'Failed to load employee details.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleFieldChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleCountryChange = async (countryId) => {
    setValues((prev) => ({ ...prev, countryId, cityId: '' }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.countryId;
      delete next.cityId;
      return next;
    });

    if (!countryId) {
      setCities([]);
      return;
    }

    setIsCitiesLoading(true);
    try {
      const cityList = await getCitiesByCountry(countryId);
      setCities(Array.isArray(cityList) ? cityList : []);
    } catch (error) {
      setCities([]);
      setFeedback({
        variant: 'danger',
        message: error.message || 'Failed to load cities for the selected country.',
      });
    } finally {
      setIsCitiesLoading(false);
    }
  };

  const handleOtherCityChange = (checked) => {
    setValues((prev) => ({
      ...prev,
      otherCity: checked,
      cityId: checked ? '' : prev.cityId,
      otherCityName: checked ? prev.otherCityName : '',
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.cityId;
      delete next.otherCityName;
      return next;
    });
  };

  const handleSkillToggle = (skillId) => {
    setValues((prev) => {
      const exists = prev.skillIds.includes(skillId);
      const nextSkillIds = exists
        ? prev.skillIds.filter((sid) => sid !== skillId)
        : [...prev.skillIds, skillId];
      return { ...prev, skillIds: nextSkillIds };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) {
      return;
    }

    setFeedback({ variant: '', message: '' });
    const validationErrors = validateEmployeeForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFeedback({
        variant: 'danger',
        message: 'Please fix the highlighted validation errors.',
      });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const payload = buildEmployeePayload(values);
      const updated = await updateEmployee(id, payload);
      navigate('/employees', {
        state: {
          successMessage: `Employee "${updated.firstName} ${updated.lastName}" updated successfully.`,
        },
      });
    } catch (error) {
      const fieldErrors = error.fieldErrors || {};
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else if (error.status === 409) {
        setErrors({ email: error.message });
      }
      setFeedback({
        variant: 'danger',
        message: error.message || 'Failed to update employee.',
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Edit Employee"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'Employee', to: '/employees' },
          { label: 'Edit' },
        ]}
      />

      <div className="content-card">
        <h2 className="h5 mb-4">Employee Details</h2>

        {feedback.message && (
          <AlertBanner
            variant={feedback.variant}
            message={feedback.message}
            onClose={() => setFeedback({ variant: '', message: '' })}
          />
        )}

        {isLoading && <LoadingSpinner label="Loading employee details..." />}

        {!isLoading && loadError && (
          <div>
            <AlertBanner variant="danger" message={loadError} />
            <Link to="/employees" className="btn btn-secondary btn-sm">
              Back to Search
            </Link>
          </div>
        )}

        {!isLoading && !loadError && (
          <EmployeeForm
            values={values}
            errors={errors}
            countries={countries}
            cities={cities}
            skills={skills}
            isCitiesLoading={isCitiesLoading}
            isSubmitting={isSubmitting}
            onFieldChange={handleFieldChange}
            onCountryChange={handleCountryChange}
            onOtherCityChange={handleOtherCityChange}
            onSkillToggle={handleSkillToggle}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/employees')}
          />
        )}
      </div>
    </div>
  );
}

