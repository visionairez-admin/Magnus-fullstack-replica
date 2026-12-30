package com.magnusreplica.skill;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface SkillRepository extends JpaRepository<Skill, Long> {

    List<Skill> findAllByActiveTrueOrderByNameAsc();

    List<Skill> findAllByIdInAndActiveTrue(Collection<Long> ids);
}

