const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;

export const INITIAL_EMPLOYEE_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  mobileNumber: '',
  dateOfBirth: '',
  gender: 'MALE',
  address: '',
  countryId: '',
  cityId: '',
  otherCity: false,
  otherCityName: '',
  skillIds: [],
};

export function validateEmployeeForm(values) {
  const errors = {};

  const firstName = values.firstName.trim();
  if (!firstName) {
    errors.firstName = 'First name is required';
  } else if (firstName.length > 100) {
    errors.firstName = 'First name must not exceed 100 characters';
  }

  const lastName = values.lastName.trim();
  if (!lastName) {
    errors.lastName = 'Last name is required';
  } else if (lastName.length > 100) {
    errors.lastName = 'Last name must not exceed 100 characters';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Must be a valid email address';
  } else if (email.length > 255) {
    errors.email = 'Email must not exceed 255 characters';
  }

  const mobile = values.mobileNumber.trim();
  if (!mobile) {
    errors.mobileNumber = 'Mobile number is required';
  } else if (!MOBILE_REGEX.test(mobile)) {
    errors.mobileNumber = 'Mobile number must contain 10 to 15 digits';
  }

  if (values.dateOfBirth) {
    const today = new Date().toISOString().slice(0, 10);
    if (values.dateOfBirth >= today) {
      errors.dateOfBirth = 'Date of birth must be in the past';
    }
  }

  if (!values.gender) {
    errors.gender = 'Gender is required';
  }

  if (values.address && values.address.length > 1000) {
    errors.address = 'Address must not exceed 1000 characters';
  }

  if (values.otherCity) {
    const otherName = values.otherCityName.trim();
    if (!otherName) {
      errors.otherCityName = 'Other city name is required when Other City is checked';
    } else if (otherName.length > 100) {
      errors.otherCityName = 'Other city name must not exceed 100 characters';
    }
  }

  return errors;
}

export function buildEmployeePayload(values) {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim(),
    mobileNumber: values.mobileNumber.trim(),
    dateOfBirth: values.dateOfBirth ? values.dateOfBirth : null,
    gender: values.gender,
    address: values.address.trim() ? values.address.trim() : null,
    countryId: values.countryId ? Number(values.countryId) : null,
    cityId: !values.otherCity && values.cityId ? Number(values.cityId) : null,
    otherCity: Boolean(values.otherCity),
    otherCityName: values.otherCity && values.otherCityName.trim() ? values.otherCityName.trim() : null,
    skillIds: values.skillIds,
  };
}

export function mapEmployeeToForm(employee) {
  return {
    firstName: employee.firstName ?? '',
    lastName: employee.lastName ?? '',
    email: employee.email ?? '',
    mobileNumber: employee.mobileNumber ?? '',
    dateOfBirth: employee.dateOfBirth ?? '',
    gender: employee.gender ?? 'MALE',
    address: employee.address ?? '',
    countryId: employee.countryId != null ? String(employee.countryId) : '',
    cityId: employee.cityId != null ? String(employee.cityId) : '',
    otherCity: Boolean(employee.otherCity),
    otherCityName: employee.otherCityName ?? '',
    skillIds: Array.isArray(employee.skills) ? employee.skills.map((skill) => skill.id) : [],
  };
}

