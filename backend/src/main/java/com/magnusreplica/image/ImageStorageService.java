package com.magnusreplica.image;

import com.magnusreplica.common.exception.BadRequestException;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class ImageStorageService {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024L * 1024L;

    private static final Map<String, Set<String>> ALLOWED_MIME_EXTENSIONS = Map.of(
            "image/png", Set.of(".png"),
            "image/jpeg", Set.of(".jpg", ".jpeg"),
            "image/gif", Set.of(".gif"),
            "image/webp", Set.of(".webp")
    );

    private static final Map<String, String> CANONICAL_EXTENSIONS = Map.of(
            "image/png", ".png",
            "image/jpeg", ".jpg",
            "image/gif", ".gif",
            "image/webp", ".webp"
    );

    private final Path storageRoot;

    public ImageStorageService(@Value("${app.storage.image-dir:uploads/images}") String imageDir) {
        this.storageRoot = Paths.get(imageDir).toAbsolutePath().normalize();
    }

    public StoredFileMetadata store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a non-empty image file.");
        }

        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("Image file must not exceed 5 MB.");
        }

        String contentType = normalizeContentType(file.getContentType());
        Set<String> allowedExtensions = ALLOWED_MIME_EXTENSIONS.get(contentType);
        if (allowedExtensions == null) {
            throw new BadRequestException("Unsupported file type. Allowed types: PNG, JPEG, GIF, WEBP.");
        }

        String originalFilename = sanitizeFilename(file.getOriginalFilename(), "image");
        String extension = extractExtension(originalFilename);
        if (!allowedExtensions.contains(extension)) {
            throw new BadRequestException("File extension does not match the image content type (" + contentType + ").");
        }

        validateImageSignature(file, contentType);

        String storedFilename = UUID.randomUUID() + CANONICAL_EXTENSIONS.get(contentType);
        Path targetPath = resolveSafePath(storedFilename);

        try {
            Files.createDirectories(storageRoot);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store image file.", ex);
        }

        return new StoredFileMetadata(originalFilename, storedFilename, contentType, file.getSize());
    }

    public Resource loadAsResource(String storedFilename) {
        Path filePath = resolveSafePath(storedFilename);
        if (!Files.exists(filePath) || !Files.isRegularFile(filePath)) {
            throw new ResourceNotFoundException("Stored image file could not be found.");
        }
        try {
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Stored image file could not be read.");
            }
            return resource;
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Stored image file could not be found.");
        }
    }

    public void deleteQuietly(String storedFilename) {
        try {
            Path filePath = resolveSafePath(storedFilename);
            Files.deleteIfExists(filePath);
        } catch (IOException | BadRequestException ignored) {
            // Best-effort cleanup for orphaned files.
        }
    }

    public String sanitizeFilename(String rawName, String fallback) {
        if (rawName == null) {
            return fallback;
        }
        String normalizedSlashes = rawName.replace('\\', '/');
        String baseName = normalizedSlashes.substring(normalizedSlashes.lastIndexOf('/') + 1);
        String cleaned = baseName
                .replaceAll("[\\r\\n\"<>:|?*\\p{Cntrl}]", "")
                .trim();
        if (cleaned.isEmpty() || ".".equals(cleaned) || "..".equals(cleaned)) {
            return fallback;
        }
        return cleaned.length() > 255 ? cleaned.substring(0, 255) : cleaned;
    }

    public String buildDownloadFilename(String displayName, String contentType) {
        String safe = sanitizeFilename(displayName, "image");
        String canonicalExt = CANONICAL_EXTENSIONS.getOrDefault(contentType, "");
        String existingExt = extractExtension(safe);
        Set<String> allowed = ALLOWED_MIME_EXTENSIONS.getOrDefault(contentType, Set.of());
        if (!allowed.contains(existingExt) && !canonicalExt.isEmpty()) {
            int maxBaseLength = Math.max(1, 255 - canonicalExt.length());
            String base = safe.length() > maxBaseLength ? safe.substring(0, maxBaseLength) : safe;
            return base + canonicalExt;
        }
        return safe;
    }

    private Path resolveSafePath(String storedFilename) {
        if (storedFilename == null || storedFilename.isBlank()
                || storedFilename.contains("/") || storedFilename.contains("\\") || storedFilename.contains("..")) {
            throw new BadRequestException("Invalid stored filename.");
        }
        Path resolved = storageRoot.resolve(storedFilename).normalize().toAbsolutePath();
        if (!resolved.startsWith(storageRoot)) {
            throw new BadRequestException("Invalid storage path.");
        }
        return resolved;
    }

    private String normalizeContentType(String rawContentType) {
        if (rawContentType == null) {
            return "";
        }
        int semicolon = rawContentType.indexOf(';');
        String base = semicolon >= 0 ? rawContentType.substring(0, semicolon) : rawContentType;
        return base.trim().toLowerCase(Locale.ROOT);
    }

    private String extractExtension(String filename) {
        int lastDot = filename.lastIndexOf('.');
        if (lastDot < 0 || lastDot == filename.length() - 1) {
            return "";
        }
        return filename.substring(lastDot).toLowerCase(Locale.ROOT);
    }

    private void validateImageSignature(MultipartFile file, String contentType) {
        byte[] header = new byte[12];
        int bytesRead;
        try (InputStream is = file.getInputStream()) {
            bytesRead = is.readNBytes(header, 0, header.length);
        } catch (IOException ex) {
            throw new BadRequestException("Unable to read uploaded file content.");
        }

        boolean valid = switch (contentType) {
            case "image/png" -> bytesRead >= 8
                    && (header[0] & 0xFF) == 0x89
                    && header[1] == 0x50
                    && header[2] == 0x4E
                    && header[3] == 0x47
                    && header[4] == 0x0D
                    && header[5] == 0x0A
                    && header[6] == 0x1A
                    && header[7] == 0x0A;
            case "image/jpeg" -> bytesRead >= 3
                    && (header[0] & 0xFF) == 0xFF
                    && (header[1] & 0xFF) == 0xD8
                    && (header[2] & 0xFF) == 0xFF;
            case "image/gif" -> bytesRead >= 6
                    && header[0] == 'G'
                    && header[1] == 'I'
                    && header[2] == 'F'
                    && header[3] == '8'
                    && (header[4] == '7' || header[4] == '9')
                    && header[5] == 'a';
            case "image/webp" -> bytesRead >= 12
                    && header[0] == 'R'
                    && header[1] == 'I'
                    && header[2] == 'F'
                    && header[3] == 'F'
                    && header[8] == 'W'
                    && header[9] == 'E'
                    && header[10] == 'B'
                    && header[11] == 'P';
            default -> false;
        };

        if (!valid) {
            throw new BadRequestException("File content does not match a valid " + contentType + " image.");
        }
    }

    public record StoredFileMetadata(
            String originalFilename,
            String storedFilename,
            String contentType,
            long fileSize
    ) {
    }
}

