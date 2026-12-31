package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.card.CardResponse;
import com.hackathon.backend.security.UserPrincipal;
import com.hackathon.backend.service.CardService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/cards")
@RequiredArgsConstructor
@Tag(name = "Cards", description = "Authenticated customer credit card management endpoints")
public class CardController {

    private final CardService cardService;

    @GetMapping
    @Operation(summary = "List all credit cards belonging to the authenticated customer")
    public ResponseEntity<ApiResponse<List<CardResponse>>> getMyCards(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cardService.getMyCards(principal)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Retrieve masked details of a credit card owned by the authenticated customer")
    public ResponseEntity<ApiResponse<CardResponse>> getMyCardById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(cardService.getMyCardById(principal, id)));
    }
}
