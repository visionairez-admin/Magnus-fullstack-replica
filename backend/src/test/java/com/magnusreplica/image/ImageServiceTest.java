package com.magnusreplica.image;

import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.image.ImageStorageService.StoredFileMetadata;
import com.magnusreplica.image.dto.ImageResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ImageServiceTest {

    @Mock
    private UploadedImageRepository imageRepository;

    @Mock
    private ImageStorageService storageService;

    @InjectMocks
    private ImageService imageService;

    @Test
    void uploadImage_shouldUseSanitizedCustomFileNameAndReturnApiUrls() {
        MockMultipartFile file = new MockMultipartFile("file", "raw.png", "image/png", new byte[]{1, 2, 3});
        StoredFileMetadata stored = new StoredFileMetadata("raw.png", "uuid-1.png", "image/png", 3L);

        when(storageService.store(file)).thenReturn(stored);
        when(storageService.sanitizeFilename("Profile Photo", "raw.png")).thenReturn("Profile Photo");
        when(imageRepository.save(any(UploadedImage.class))).thenAnswer(invocation -> {
            UploadedImage saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 42L);
            return saved;
        });

        ImageResponse response = imageService.uploadImage(file, "Profile Photo");

        assertThat(response.id()).isEqualTo(42L);
        assertThat(response.fileName()).isEqualTo("Profile Photo");
        assertThat(response.originalFilename()).isEqualTo("raw.png");
        assertThat(response.url()).isEqualTo("/api/v1/images/42/content");
        assertThat(response.downloadUrl()).isEqualTo("/api/v1/images/42/download");
    }

    @Test
    void uploadImage_shouldCleanupStoredFileWhenDatabaseSaveFails() {
        MockMultipartFile file = new MockMultipartFile("file", "raw.png", "image/png", new byte[]{1, 2, 3});
        StoredFileMetadata stored = new StoredFileMetadata("raw.png", "uuid-fail.png", "image/png", 3L);

        when(storageService.store(file)).thenReturn(stored);
        when(imageRepository.save(any(UploadedImage.class))).thenThrow(new RuntimeException("DB error"));

        assertThatThrownBy(() -> imageService.uploadImage(file, null))
                .isInstanceOf(RuntimeException.class);

        verify(storageService).deleteQuietly("uuid-fail.png");
    }

    @Test
    void listImages_shouldReturnMappedResponsesWithoutFilesystemPaths() {
        UploadedImage entity = new UploadedImage("Banner", "banner.png", "uuid-2.png", "image/png", 1024L);
        ReflectionTestUtils.setField(entity, "id", 7L);
        when(imageRepository.findAllByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(entity));

        List<ImageResponse> result = imageService.listImages();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).fileName()).isEqualTo("Banner");
        assertThat(result.get(0).url()).isEqualTo("/api/v1/images/7/content");
        assertThat(result.get(0).downloadUrl()).isEqualTo("/api/v1/images/7/download");
    }

    @Test
    void loadImage_shouldThrowNotFoundWhenMetadataMissing() {
        when(imageRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> imageService.loadImage(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void loadImage_shouldReturnResourceAndDownloadFilename() {
        UploadedImage entity = new UploadedImage("Avatar", "avatar.png", "uuid-3.png", "image/png", 5L);
        ReflectionTestUtils.setField(entity, "id", 9L);
        ByteArrayResource resource = new ByteArrayResource(new byte[]{1, 2, 3, 4, 5});

        when(imageRepository.findById(9L)).thenReturn(Optional.of(entity));
        when(storageService.loadAsResource("uuid-3.png")).thenReturn(resource);
        when(storageService.buildDownloadFilename("Avatar", "image/png")).thenReturn("Avatar.png");

        ImageResource loaded = imageService.loadImage(9L);

        assertThat(loaded.contentType()).isEqualTo("image/png");
        assertThat(loaded.downloadFilename()).isEqualTo("Avatar.png");
        assertThat(loaded.fileSize()).isEqualTo(5L);
    }
}

