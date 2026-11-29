package com.pulso.assistant.controller;

import com.pulso.assistant.dto.AssistantDtos.AskRequest;
import com.pulso.assistant.dto.AssistantDtos.AskResponse;
import com.pulso.assistant.service.AssistantService;
import com.pulso.common.security.CurrentUser;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "PULSO AI")
@RestController
@RequestMapping("/api/v1/assistant")
@PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
public class AssistantController {

    private final AssistantService servicio;

    public AssistantController(AssistantService servicio) {
        this.servicio = servicio;
    }

    @PostMapping("/ask")
    public AskResponse preguntar(@Valid @RequestBody AskRequest solicitud) {
        return servicio.preguntar(CurrentUser.get(), solicitud.question());
    }
}
