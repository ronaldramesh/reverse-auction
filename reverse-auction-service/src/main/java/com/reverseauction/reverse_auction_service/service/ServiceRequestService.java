package com.reverseauction.reverse_auction_service.service;

import com.reverseauction.reverse_auction_service.dto.CreateRequestDTO;
import com.reverseauction.reverse_auction_service.dto.RequestResponseDTO;
import com.reverseauction.reverse_auction_service.entity.Category;
import com.reverseauction.reverse_auction_service.entity.ServiceRequest;
import com.reverseauction.reverse_auction_service.entity.User;
import com.reverseauction.reverse_auction_service.repository.CategoryRepository;
import com.reverseauction.reverse_auction_service.repository.ServiceRequestRepository;
import com.reverseauction.reverse_auction_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ServiceRequestService {

    private final ServiceRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    public RequestResponseDTO createRequest(CreateRequestDTO dto) {
        // Get current user
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User client = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify user is a client
        if (client.getRole() != User.UserRole.CLIENT) {
            throw new RuntimeException("Only clients can create service requests");
        }

        // Get category
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        // Create request
        ServiceRequest request = new ServiceRequest();
        request.setClient(client);
        request.setCategory(category);
        request.setTitle(dto.getTitle());
        request.setDescription(dto.getDescription());
        request.setBudgetMin(dto.getBudgetMin());
        request.setBudgetMax(dto.getBudgetMax());
        request.setBudgetCurrency(dto.getBudgetCurrency());
        request.setDeadline(dto.getDeadline());
        request.setLocation(dto.getLocation());
        request.setIsRemote(dto.getIsRemote());
        request.setStatus(ServiceRequest.RequestStatus.OPEN);
        request.setTotalBids(0);
        request.setViewsCount(0);

        // Set expiration (30 days from now or deadline, whichever is earlier)
        LocalDateTime expiration = LocalDateTime.now().plusDays(30);
        if (dto.getDeadline() != null) {
            LocalDateTime deadlineDateTime = dto.getDeadline().atStartOfDay();
            if (deadlineDateTime.isBefore(expiration)) {
                expiration = deadlineDateTime;
            }
        }
        request.setExpiresAt(expiration);

        ServiceRequest savedRequest = requestRepository.save(request);

        return convertToDTO(savedRequest);
    }

    public List<RequestResponseDTO> getAllRequests() {
        return requestRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RequestResponseDTO> getOpenRequests() {
        return requestRepository.findByStatus(ServiceRequest.RequestStatus.OPEN).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public RequestResponseDTO getRequestById(Long id) {
        ServiceRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        // Increment view count
        request.setViewsCount(request.getViewsCount() + 1);
        requestRepository.save(request);

        return convertToDTO(request);
    }

    public List<RequestResponseDTO> getMyRequests() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User client = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return requestRepository.findByClientId(client.getId()).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<RequestResponseDTO> searchRequests(String keyword) {
        return requestRepository.searchByKeyword(keyword).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteRequest(Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User client = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        ServiceRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        // Verify ownership
        if (!request.getClient().getId().equals(client.getId())) {
            throw new RuntimeException("You can only delete your own requests");
        }

        // Can only delete if no accepted bid
        if (request.getAcceptedBidId() != null) {
            throw new RuntimeException("Cannot delete request with accepted bid");
        }

        requestRepository.delete(request);
    }

    private RequestResponseDTO convertToDTO(ServiceRequest request) {
        return RequestResponseDTO.builder()
                .id(request.getId())
                .title(request.getTitle())
                .description(request.getDescription())
                .categoryId(request.getCategory().getId())
                .categoryName(request.getCategory().getName())
                .budgetMin(request.getBudgetMin())
                .budgetMax(request.getBudgetMax())
                .budgetCurrency(request.getBudgetCurrency())
                .deadline(request.getDeadline())
                .location(request.getLocation())
                .isRemote(request.getIsRemote())
                .status(request.getStatus())
                .totalBids(request.getTotalBids())
                .viewsCount(request.getViewsCount())
                .clientId(request.getClient().getId())
                .clientName(request.getClient().getFullName())
                .createdAt(request.getCreatedAt())
                .build();
    }
}