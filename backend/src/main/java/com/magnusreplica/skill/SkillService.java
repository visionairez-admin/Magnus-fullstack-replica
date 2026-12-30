package com.magnusreplica.skill;

import com.magnusreplica.skill.dto.SkillResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SkillService {

    private final SkillRepository skillRepository;

    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> getActiveSkills() {
        return skillRepository.findAllByActiveTrueOrderByNameAsc()
                .stream()
                .map(SkillResponse::from)
                .toList();
    }
}

