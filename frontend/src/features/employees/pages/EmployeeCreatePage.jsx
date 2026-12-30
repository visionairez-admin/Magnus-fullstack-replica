import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AlertBanner from '../../../components/common/AlertBanner.jsx';
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx';
import PageHeader from '../../../components/common/PageHeader.jsx';
import {
  createEmployee,
  getActiveSkills,
  getCitiesByCountry,
  getCountries,
} from '../api/employeeApi.js';
import EmployeeForm from '../components/EmployeeForm.jsx';
import {
  buildEmployeePayload,
  INITIAL_EMPLOYEE_FORM,
  validateEmployeeForm,
} from '../utils/employeeValidation.js';

export default function EmployeeCreatePage() {
  const navigate = useNavigate();
  const submittingRef = useRef(false);

  const [values, setValues] = useState(INITIAL_EMPLOYEE_FORM);
  const [errors, setErrors] = useState({});
  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);

  const [isLoadingRefData, setIsLoadingRefData] = useState(true);
  const [refDataError, setRefDataError] = useState('');
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ variant: '', message: '' });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCountries(), getActiveSkills()])
      .then(([countryList, skillList]) => {
        if (!cancelled) {
          setCountries(Array.isArray(countryList) ? countryList : []);
          setSkills(Array.isArray(skillList) ? skillList : []);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setRefDataError(error.message || 'Failed to load countries and skills.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingRefData(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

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
        ? prev.skillIds.filter((id) => id !== skillId)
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
      const created = await createEmployee(payload);
      setValues(INITIAL_EMPLOYEE_FORM);
      setCities([]);
      setErrors({});
      setFeedback({
        variant: 'success',
        message: `Employee "${created.firstName} ${created.lastName}" created successfully.`,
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
        message: error.message || 'Failed to create employee.',
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/employees');
  };

  return (
    <div className="container-fluid px-0">
      <PageHeader
        title="Employee"
        breadcrumbs={[
          { label: 'Home', to: '/', icon: 'bi-speedometer2' },
          { label: 'Employee', to: '/employees' },
          { label: 'Create' },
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

        {isLoadingRefData && <LoadingSpinner label="Loading form options..." />}

        {!isLoadingRefData && refDataError && (
          <AlertBanner variant="danger" message={refDataError} />
        )}

        {!isLoadingRefData && !refDataError && (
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
            onCancel={handleCancel}
          />
        )}
      </div>
    </div>
  );
}

