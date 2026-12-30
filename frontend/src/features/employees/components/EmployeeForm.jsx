export default function EmployeeForm({
  values,
  errors,
  countries,
  cities,
  skills,
  isCitiesLoading,
  isSubmitting,
  onFieldChange,
  onCountryChange,
  onOtherCityChange,
  onSkillToggle,
  onSubmit,
  onCancel,
}) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="row g-3">
        <div className="col-md-4">
          <label htmlFor="emp-first-name" className="form-label fw-semibold">
            First Name <span className="text-danger">*</span>
          </label>
          <input
            id="emp-first-name"
            name="firstName"
            type="text"
            className={`form-control${errors.firstName ? ' is-invalid' : ''}`}
            placeholder="First Name"
            maxLength={100}
            value={values.firstName}
            onChange={(e) => onFieldChange('firstName', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-last-name" className="form-label fw-semibold">
            Last Name <span className="text-danger">*</span>
          </label>
          <input
            id="emp-last-name"
            name="lastName"
            type="text"
            className={`form-control${errors.lastName ? ' is-invalid' : ''}`}
            placeholder="Last Name"
            maxLength={100}
            value={values.lastName}
            onChange={(e) => onFieldChange('lastName', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-email" className="form-label fw-semibold">
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="emp-email"
            name="email"
            type="email"
            className={`form-control${errors.email ? ' is-invalid' : ''}`}
            placeholder="Email Id"
            maxLength={255}
            value={values.email}
            onChange={(e) => onFieldChange('email', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-mobile" className="form-label fw-semibold">
            Mobile Number <span className="text-danger">*</span>
          </label>
          <input
            id="emp-mobile"
            name="mobileNumber"
            type="text"
            inputMode="numeric"
            className={`form-control${errors.mobileNumber ? ' is-invalid' : ''}`}
            placeholder="Mobile No"
            maxLength={15}
            value={values.mobileNumber}
            onChange={(e) => onFieldChange('mobileNumber', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.mobileNumber && <div className="invalid-feedback">{errors.mobileNumber}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-dob" className="form-label fw-semibold">
            Date Of Birth
          </label>
          <input
            id="emp-dob"
            name="dateOfBirth"
            type="date"
            className={`form-control${errors.dateOfBirth ? ' is-invalid' : ''}`}
            value={values.dateOfBirth}
            onChange={(e) => onFieldChange('dateOfBirth', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.dateOfBirth && <div className="invalid-feedback">{errors.dateOfBirth}</div>}
        </div>

        <div className="col-md-4">
          <span className="form-label fw-semibold d-block">
            Gender <span className="text-danger">*</span>
          </span>
          <div className="d-flex gap-4 pt-1">
            <div className="form-check">
              <input
                id="emp-gender-male"
                name="gender"
                type="radio"
                className="form-check-input"
                value="MALE"
                checked={values.gender === 'MALE'}
                onChange={(e) => onFieldChange('gender', e.target.value)}
                disabled={isSubmitting}
              />
              <label htmlFor="emp-gender-male" className="form-check-label">
                Male
              </label>
            </div>
            <div className="form-check">
              <input
                id="emp-gender-female"
                name="gender"
                type="radio"
                className="form-check-input"
                value="FEMALE"
                checked={values.gender === 'FEMALE'}
                onChange={(e) => onFieldChange('gender', e.target.value)}
                disabled={isSubmitting}
              />
              <label htmlFor="emp-gender-female" className="form-check-label">
                Female
              </label>
            </div>
          </div>
          {errors.gender && <div className="text-danger small mt-1">{errors.gender}</div>}
        </div>

        <div className="col-12">
          <label htmlFor="emp-address" className="form-label fw-semibold">
            Address
          </label>
          <textarea
            id="emp-address"
            name="address"
            rows={3}
            className={`form-control${errors.address ? ' is-invalid' : ''}`}
            placeholder="Address"
            maxLength={1000}
            value={values.address}
            onChange={(e) => onFieldChange('address', e.target.value)}
            disabled={isSubmitting}
          />
          {errors.address && <div className="invalid-feedback">{errors.address}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-country" className="form-label fw-semibold">
            Country
          </label>
          <select
            id="emp-country"
            name="countryId"
            className={`form-select${errors.countryId ? ' is-invalid' : ''}`}
            value={values.countryId}
            onChange={(e) => onCountryChange(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="">--Select Country--</option>
            {countries.map((country) => (
              <option key={country.id} value={String(country.id)}>
                {country.name}
              </option>
            ))}
          </select>
          {errors.countryId && <div className="invalid-feedback">{errors.countryId}</div>}
        </div>

        <div className="col-md-4">
          <label htmlFor="emp-city" className="form-label fw-semibold">
            City
          </label>
          <select
            id="emp-city"
            name="cityId"
            className={`form-select${errors.cityId ? ' is-invalid' : ''}`}
            value={values.cityId}
            onChange={(e) => onFieldChange('cityId', e.target.value)}
            disabled={isSubmitting || values.otherCity || !values.countryId || isCitiesLoading}
          >
            <option value="">
              {isCitiesLoading ? 'Loading cities...' : '--Select City--'}
            </option>
            {cities.map((city) => (
              <option key={city.id} value={String(city.id)}>
                {city.name}
              </option>
            ))}
          </select>
          {errors.cityId && <div className="invalid-feedback">{errors.cityId}</div>}
        </div>

        <div className="col-md-4 d-flex flex-column justify-content-end">
          <div className="form-check mb-2">
            <input
              id="emp-other-city-check"
              type="checkbox"
              className="form-check-input"
              checked={values.otherCity}
              onChange={(e) => onOtherCityChange(e.target.checked)}
              disabled={isSubmitting}
            />
            <label htmlFor="emp-other-city-check" className="form-check-label fw-semibold">
              Other City
            </label>
          </div>

          {values.otherCity && (
            <div>
              <label htmlFor="emp-other-city-name" className="form-label visually-hidden">
                Other City Name
              </label>
              <input
                id="emp-other-city-name"
                name="otherCityName"
                type="text"
                className={`form-control${errors.otherCityName ? ' is-invalid' : ''}`}
                placeholder="Enter City Name"
                maxLength={100}
                value={values.otherCityName}
                onChange={(e) => onFieldChange('otherCityName', e.target.value)}
                disabled={isSubmitting}
              />
              {errors.otherCityName && (
                <div className="invalid-feedback">{errors.otherCityName}</div>
              )}
            </div>
          )}
        </div>

        <div className="col-12">
          <span className="form-label fw-semibold d-block">Skills</span>
          {skills.length === 0 ? (
            <p className="text-muted small mb-0">No skills available.</p>
          ) : (
            <div className="row g-2">
              {skills.map((skill) => {
                const checked = values.skillIds.includes(skill.id);
                return (
                  <div className="col-sm-6 col-md-4 col-lg-3" key={skill.id}>
                    <div className="form-check">
                      <input
                        id={`emp-skill-${skill.id}`}
                        type="checkbox"
                        className="form-check-input"
                        checked={checked}
                        onChange={() => onSkillToggle(skill.id)}
                        disabled={isSubmitting}
                      />
                      <label htmlFor={`emp-skill-${skill.id}`} className="form-check-label">
                        {skill.name}
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {errors.skillIds && <div className="text-danger small mt-1">{errors.skillIds}</div>}
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
        <button
          type="button"
          className="btn btn-danger"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-success" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
              Saving...
            </>
          ) : (
            'Save'
          )}
        </button>
      </div>
    </form>
  );
}

