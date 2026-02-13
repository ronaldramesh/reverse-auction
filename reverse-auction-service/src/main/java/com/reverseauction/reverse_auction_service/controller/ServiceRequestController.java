package com.reverseauction.reverse_auction_service.controller;

import com.reverseauction.reverse_auction_service.dto.CreateRequestDTO;
import com.reverseauction.reverse_auction_service.dto.RequestResponseDTO;
import com.reverseauction.reverse_auction_service.service.ServiceRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ServiceRequestController {

    private final ServiceRequestService requestService;

    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<RequestResponseDTO> createRequest(@Valid @RequestBody CreateRequestDTO dto) {
        RequestResponseDTO response = requestService.createRequest(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<RequestResponseDTO>> getAllRequests() {
        List<RequestResponseDTO> requests = requestService.getAllRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/open")
    public ResponseEntity<List<RequestResponseDTO>> getOpenRequests() {
        List<RequestResponseDTO> requests = requestService.getOpenRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RequestResponseDTO> getRequestById(@PathVariable Long id) {
        RequestResponseDTO request = requestService.getRequestById(id);
        return ResponseEntity.ok(request);
    }

    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<List<RequestResponseDTO>> getMyRequests() {
        List<RequestResponseDTO> requests = requestService.getMyRequests();
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/search")
    public ResponseEntity<List<RequestResponseDTO>> searchRequests(@RequestParam String keyword) {
        List<RequestResponseDTO> requests = requestService.searchRequests(keyword);
        return ResponseEntity.ok(requests);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<Void> deleteRequest(@PathVariable Long id) {
        requestService.deleteRequest(id);
        return ResponseEntity.noContent().build();
    }
}