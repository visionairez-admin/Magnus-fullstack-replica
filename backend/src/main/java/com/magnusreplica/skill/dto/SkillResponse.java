package com.magnusreplica.skill.dto;

import com.magnusreplica.skill.Skill;

public record SkillResponse(
        Long id,
        String name
) {
    public static SkillResponse from(Skill skill) {
        return new SkillResponse(skill.getId(), skill.getName());
    }
}

