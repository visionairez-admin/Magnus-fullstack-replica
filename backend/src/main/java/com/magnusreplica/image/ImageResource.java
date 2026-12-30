package com.magnusreplica.image;

import org.springframework.core.io.Resource;

public record ImageResource(
        Resource resource,
        String contentType,
        String downloadFilename,
        long fileSize
) {
}

