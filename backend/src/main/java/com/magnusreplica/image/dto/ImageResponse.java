package com.magnusreplica.image.dto;

import com.magnusreplica.image.UploadedImage;

import java.time.Instant;

public record ImageResponse(
        Long id,
        String fileName,
        String originalFilename,
        String contentType,
        long fileSize,
        String url,
        String downloadUrl,
        Instant createdAt
) {
    public static ImageResponse from(UploadedImage image) {
        Long id = image.getId();
        return new ImageResponse(
                id,
                image.getDisplayName(),
                image.getOriginalFilename(),
                image.getContentType(),
                image.getFileSize(),
                "/api/v1/images/" + id + "/content",
                "/api/v1/images/" + id + "/download",
                image.getCreatedAt()
        );
    }
}

