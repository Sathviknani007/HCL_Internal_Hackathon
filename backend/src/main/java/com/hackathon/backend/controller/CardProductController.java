package com.hackathon.backend.controller;

import com.hackathon.backend.dto.ApiResponse;
import com.hackathon.backend.dto.card.CardProductResponse;
import com.hackathon.backend.service.CardService;
import com.hackathon.backend.util.AppConstants;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1_PREFIX + "/card-products")
@RequiredArgsConstructor
@Tag(name = "Card Products", description = "Supported credit card product catalog")
public class CardProductController {

    private final CardService cardService;

    @GetMapping
    @Operation(summary = "Retrieve all supported active credit card products")
    public ResponseEntity<ApiResponse<List<CardProductResponse>>> getCardProducts() {
        return ResponseEntity.ok(ApiResponse.ok(cardService.getActiveCardProducts()));
    }
}
