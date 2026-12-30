package com.magnusreplica.image;

import com.magnusreplica.common.exception.BadRequestException;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.image.ImageStorageService.StoredFileMetadata;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.Resource;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ImageStorageServiceTest {

    private static final byte[] VALID_PNG = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
    };

    private static final byte[] VALID_JPEG = new byte[]{
            (byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00, 0x10
    };

    @TempDir
    Path tempDir;

    private ImageStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService = new ImageStorageService(tempDir.toString());
    }

    @Test
    void store_shouldSaveValidPngWithGeneratedUniqueFilename() {
        MockMultipartFile file = new MockMultipartFile("file", "photo.png", "image/png", VALID_PNG);

        StoredFileMetadata metadata = storageService.store(file);

        assertThat(metadata.originalFilename()).isEqualTo("photo.png");
        assertThat(metadata.storedFilename()).endsWith(".png").isNotEqualTo("photo.png");
        assertThat(metadata.contentType()).isEqualTo("image/png");
        assertThat(metadata.fileSize()).isEqualTo(VALID_PNG.length);
        assertThat(Files.exists(tempDir.resolve(metadata.storedFilename()))).isTrue();
    }

    @Test
    void store_shouldSanitizePathTraversalInOriginalFilename() {
        MockMultipartFile file = new MockMultipartFile("file", "..\\..\\secret\\avatar.jpg", "image/jpeg", VALID_JPEG);

        StoredFileMetadata metadata = storageService.store(file);

        assertThat(metadata.originalFilename()).isEqualTo("avatar.jpg");
        assertThat(metadata.storedFilename()).doesNotContain("..").doesNotContain("/").doesNotContain("\\");
        assertThat(Files.exists(tempDir.resolve(metadata.storedFilename()))).isTrue();
    }

    @Test
    void store_shouldRejectEmptyFile() {
        MockMultipartFile empty = new MockMultipartFile("file", "empty.png", "image/png", new byte[0]);

        assertThatThrownBy(() -> storageService.store(empty))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("non-empty");
    }

    @Test
    void store_shouldRejectUnsupportedMimeTypeIncludingSvg() {
        MockMultipartFile text = new MockMultipartFile("file", "notes.txt", "text/plain", "hello".getBytes());
        MockMultipartFile svg = new MockMultipartFile("file", "icon.svg", "image/svg+xml", "<svg/>".getBytes());

        assertThatThrownBy(() -> storageService.store(text))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Unsupported file type");
        assertThatThrownBy(() -> storageService.store(svg))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Unsupported file type");
    }

    @Test
    void store_shouldRejectExtensionMismatchAndInvalidMagicBytes() {
        MockMultipartFile badExt = new MockMultipartFile("file", "photo.jpg", "image/png", VALID_PNG);
        MockMultipartFile spoofed = new MockMultipartFile("file", "fake.png", "image/png", "not-a-png-file".getBytes());

        assertThatThrownBy(() -> storageService.store(badExt))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("extension");
        assertThatThrownBy(() -> storageService.store(spoofed))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("content does not match");
    }

    @Test
    void loadAsResource_shouldReturnStoredFileAndThrow404WhenMissing() {
        MockMultipartFile file = new MockMultipartFile("file", "pic.png", "image/png", VALID_PNG);
        StoredFileMetadata metadata = storageService.store(file);

        Resource resource = storageService.loadAsResource(metadata.storedFilename());
        assertThat(resource.exists()).isTrue();

        assertThatThrownBy(() -> storageService.loadAsResource("does-not-exist.png"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void loadAsResource_shouldRejectPathTraversal() {
        assertThatThrownBy(() -> storageService.loadAsResource("../application.yml"))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void buildDownloadFilename_shouldAppendExtensionWhenMissing() {
        assertThat(storageService.buildDownloadFilename("My Banner", "image/png")).isEqualTo("My Banner.png");
        assertThat(storageService.buildDownloadFilename("My Banner.png", "image/png")).isEqualTo("My Banner.png");
    }
}

