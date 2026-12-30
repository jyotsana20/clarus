package com.clarus.controller;

import com.clarus.dto.DecisionRequest;
import com.clarus.dto.DecisionResponse;
import com.clarus.dto.ReviewRequest;
import com.clarus.model.DecisionStatus;
import com.clarus.service.DecisionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@RestController
@RequestMapping("/api/decisions")
public class DecisionController {

    private final DecisionService service;

    public DecisionController(DecisionService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<DecisionResponse> create(@Valid @RequestBody DecisionRequest request) {
        DecisionResponse created = service.create(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @GetMapping
    public Page<DecisionResponse> list(
            @RequestParam(required = false) DecisionStatus status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return service.list(status, category, keyword, pageable);
    }

    @GetMapping("/{id}")
    public DecisionResponse get(@PathVariable Long id) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public DecisionResponse update(@PathVariable Long id, @Valid @RequestBody DecisionRequest request) {
        return service.update(id, request);
    }

    @PatchMapping("/{id}/review")
    public DecisionResponse review(@PathVariable Long id, @Valid @RequestBody ReviewRequest request) {
        return service.review(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/stats")
    public Map<String, Long> stats() {
        return service.stats();
    }
}
