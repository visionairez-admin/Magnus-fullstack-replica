package com.magnusreplica.employee;

import com.magnusreplica.employee.dto.EmployeeFilterRequest;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class EmployeeSpecification {

    private EmployeeSpecification() {
    }

    public static Specification<Employee> build(EmployeeFilterRequest filter, boolean isDeleted) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("isDeleted"), isDeleted));

            if (filter != null) {
                if (filter.name() != null && !filter.name().isBlank()) {
                    String pattern = "%" + filter.name().trim().toLowerCase(Locale.ROOT) + "%";
                    Expression<String> firstNameLower = cb.lower(root.get("firstName"));
                    Expression<String> lastNameLower = cb.lower(root.get("lastName"));
                    Expression<String> fullNameLower = cb.lower(
                            cb.concat(cb.concat(root.get("firstName"), " "), root.get("lastName"))
                    );
                    predicates.add(cb.or(
                            cb.like(firstNameLower, pattern),
                            cb.like(lastNameLower, pattern),
                            cb.like(fullNameLower, pattern)
                    ));
                }

                if (filter.mobile() != null && !filter.mobile().isBlank()) {
                    String mobilePattern = "%" + filter.mobile().trim() + "%";
                    predicates.add(cb.like(root.get("mobileNumber"), mobilePattern));
                }
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}

