package com.magnusreplica.image;

import com.magnusreplica.common.exception.BadRequestException;
import com.magnusreplica.common.exception.GlobalExceptionHandler;
import com.magnusreplica.common.exception.ResourceNotFoundException;
import com.magnusreplica.image.dto.ImageResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import com.magnusreplica.auth.CookieAuthFilter;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = ImageController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.ASSIGNABLE_TYPE, classes = CookieAuthFilter.class)
)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class ImageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ImageService imageService;

    @Test
    void uploadImage_shouldReturn201WithMetadata() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "logo.png", "image/png", new byte[]{1, 2, 3, 4});
        ImageResponse response = new ImageResponse(
                1L, "Company Logo", "logo.png", "image/png", 4L,
                "/api/v1/images/1/content", "/api/v1/images/1/download",
                Instant.parse("2026-12-30T03:30:00Z")
        );

        when(imageService.uploadImage(any(), eq("Company Logo"))).thenReturn(response);

        mockMvc.perform(multipart("/api/v1/images")
                        .file(file)
                        .param("fileName", "Company Logo"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.fileName").value("Company Logo"))
                .andExpect(jsonPath("$.url").value("/api/v1/images/1/content"))
                .andExpect(jsonPath("$.downloadUrl").value("/api/v1/images/1/download"));
    }

    @Test
    void uploadImage_shouldReturn400ForInvalidFileType() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "script.txt", "text/plain", "hi".getBytes());
        when(imageService.uploadImage(any(), any()))
                .thenThrow(new BadRequestException("Unsupported file type. Allowed types: PNG, JPEG, GIF, WEBP."));

        mockMvc.perform(multipart("/api/v1/images").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message", containsString("Unsupported file type")));
    }

    @Test
    void uploadImage_shouldReturn400ForEmptyFile() throws Exception {
        MockMultipartFile empty = new MockMultipartFile("file", "empty.png", "image/png", new byte[0]);
        when(imageService.uploadImage(any(), any()))
                .thenThrow(new BadRequestException("Please select a non-empty image file."));

        mockMvc.perform(multipart("/api/v1/images").file(empty))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("non-empty")));
    }

    @Test
    void listImages_shouldReturn200WithImages() throws Exception {
        when(imageService.listImages()).thenReturn(List.of(
                new ImageResponse(
                        1L, "Logo", "logo.png", "image/png", 100L,
                        "/api/v1/images/1/content", "/api/v1/images/1/download",
                        Instant.parse("2026-12-30T03:30:00Z")
                )
        ));

        mockMvc.perform(get("/api/v1/images"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fileName").value("Logo"));
    }

    @Test
    void viewImage_shouldReturnInlineContentWithNosniff() throws Exception {
        byte[] bytes = new byte[]{1, 2, 3};
        when(imageService.loadImage(1L))
                .thenReturn(new ImageResource(new ByteArrayResource(bytes), "image/png", "Logo.png", bytes.length));

        mockMvc.perform(get("/api/v1/images/1/content"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("inline")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().bytes(bytes));
    }

    @Test
    void downloadImage_shouldReturnAttachmentDisposition() throws Exception {
        byte[] bytes = new byte[]{1, 2, 3};
        when(imageService.loadImage(1L))
                .thenReturn(new ImageResource(new ByteArrayResource(bytes), "image/png", "Logo.png", bytes.length));

        mockMvc.perform(get("/api/v1/images/1/download"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("attachment")))
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, containsString("Logo.png")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));
    }

    @Test
    void viewAndDownloadImage_shouldReturn404WhenMissing() throws Exception {
        when(imageService.loadImage(99L))
                .thenThrow(new ResourceNotFoundException("Image not found with id: 99"));

        mockMvc.perform(get("/api/v1/images/99/content"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        mockMvc.perform(get("/api/v1/images/99/download"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }
}

