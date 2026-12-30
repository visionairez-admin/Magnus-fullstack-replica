package com.magnusreplica.image;

import com.magnusreplica.image.dto.ImageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/images")
@Tag(name = "Images", description = "Upload, list, preview, and download images")
public class ImageController {

    private final ImageService imageService;

    public ImageController(ImageService imageService) {
        this.imageService = imageService;
    }

    @GetMapping
    @Operation(summary = "List uploaded images (newest first)")
    @ApiResponse(responseCode = "200", description = "Image metadata list returned")
    public List<ImageResponse> listImages() {
        return imageService.listImages();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload an image file")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Image uploaded successfully"),
            @ApiResponse(responseCode = "400", description = "Empty file, invalid file type, or invalid metadata"),
            @ApiResponse(responseCode = "413", description = "File exceeds maximum allowed size")
    })
    public ResponseEntity<ImageResponse> uploadImage(
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "fileName", required = false) String fileName
    ) {
        ImageResponse response = imageService.uploadImage(file, fileName);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{id}/content")
    @Operation(summary = "Retrieve image content inline for thumbnail or full-size view")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Image content returned"),
            @ApiResponse(responseCode = "404", description = "Image not found")
    })
    public ResponseEntity<Resource> viewImage(@PathVariable Long id) {
        return buildFileResponse(imageService.loadImage(id), false);
    }

    @GetMapping("/{id}/download")
    @Operation(summary = "Download an uploaded image as an attachment")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Image download stream returned"),
            @ApiResponse(responseCode = "404", description = "Image not found")
    })
    public ResponseEntity<Resource> downloadImage(@PathVariable Long id) {
        return buildFileResponse(imageService.loadImage(id), true);
    }

    private ResponseEntity<Resource> buildFileResponse(ImageResource image, boolean attachment) {
        ContentDisposition disposition = (attachment ? ContentDisposition.attachment() : ContentDisposition.inline())
                .filename(image.downloadFilename(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.contentType()))
                .contentLength(image.fileSize())
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(image.resource());
    }
}

