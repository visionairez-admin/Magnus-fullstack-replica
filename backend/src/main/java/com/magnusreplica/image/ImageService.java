package com.magnusreplica.image;

import com.magnusreplica.common.exception.BadRequestException;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.image.ImageStorageService.StoredFileMetadata;
import com.magnusreplica.image.dto.ImageResponse;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
public class ImageService {

    private final UploadedImageRepository imageRepository;
    private final ImageStorageService storageService;

    public ImageService(UploadedImageRepository imageRepository, ImageStorageService storageService) {
        this.imageRepository = imageRepository;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public List<ImageResponse> listImages() {
        return imageRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(ImageResponse::from)
                .toList();
    }

    @Transactional
    public ImageResponse uploadImage(MultipartFile file, String requestedFileName) {
        if (requestedFileName != null && requestedFileName.trim().length() > 255) {
            throw new BadRequestException("File Name must not exceed 255 characters.");
        }

        StoredFileMetadata stored = storageService.store(file);
        String displayName = (requestedFileName != null && !requestedFileName.trim().isEmpty())
                ? storageService.sanitizeFilename(requestedFileName, stored.originalFilename())
                : stored.originalFilename();

        UploadedImage entity = new UploadedImage(
                displayName,
                stored.originalFilename(),
                stored.storedFilename(),
                stored.contentType(),
                stored.fileSize()
        );

        try {
            UploadedImage saved = imageRepository.save(entity);
            return ImageResponse.from(saved);
        } catch (RuntimeException ex) {
            storageService.deleteQuietly(stored.storedFilename());
            throw ex;
        }
    }

    @Transactional(readOnly = true)
    public ImageResource loadImage(Long id) {
        UploadedImage entity = imageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found with id: " + id));
        Resource resource = storageService.loadAsResource(entity.getStoredFilename());
        String downloadFilename = storageService.buildDownloadFilename(entity.getDisplayName(), entity.getContentType());
        return new ImageResource(resource, entity.getContentType(), downloadFilename, entity.getFileSize());
    }
}

