package com.clarus.service;

import com.clarus.dto.DecisionRequest;
import com.clarus.dto.DecisionResponse;
import com.clarus.dto.ReviewRequest;
import com.clarus.exception.ResourceNotFoundException;
import com.clarus.model.Decision;
import com.clarus.model.DecisionStatus;
import com.clarus.repository.DecisionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class DecisionService {

    private final DecisionRepository repository;

    public DecisionService(DecisionRepository repository) {
        this.repository = repository;
    }

    public DecisionResponse create(DecisionRequest request) {
        Decision decision = new Decision();
        apply(decision, request);
        return DecisionResponse.from(repository.save(decision));
    }

    @Transactional(readOnly = true)
    public DecisionResponse getById(Long id) {
        return DecisionResponse.from(find(id));
    }

    @Transactional(readOnly = true)
    public Page<DecisionResponse> list(DecisionStatus status, String category, String keyword, Pageable pageable) {
        Specification<Decision> spec = Specification.where(null);

        if (status != null) {
            spec = spec.and((root, q, cb) -> cb.equal(root.get("status"), status));
        }
        if (category != null && !category.isBlank()) {
            String c = category.trim().toLowerCase();
            spec = spec.and((root, q, cb) -> cb.equal(cb.lower(root.get("category")), c));
        }
        if (keyword != null && !keyword.isBlank()) {
            String like = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, q, cb) -> cb.or(
                    cb.like(cb.lower(root.get("title")), like),
                    cb.like(cb.lower(root.get("description")), like),
                    cb.like(cb.lower(root.get("chosenOption")), like)));
        }
        return repository.findAll(spec, pageable).map(DecisionResponse::from);
    }

    public DecisionResponse update(Long id, DecisionRequest request) {
        Decision decision = find(id);
        apply(decision, request);
        return DecisionResponse.from(repository.save(decision));
    }

    public DecisionResponse review(Long id, ReviewRequest request) {
        Decision decision = find(id);
        decision.setActualOutcome(request.actualOutcome());
        decision.setLessonsLearned(request.lessonsLearned());
        decision.setOutcomeRating(request.outcomeRating());
        decision.setStatus(DecisionStatus.REVIEWED);
        return DecisionResponse.from(repository.save(decision));
    }

    public void delete(Long id) {
        repository.delete(find(id));
    }

    @Transactional(readOnly = true)
    public Map<String, Long> stats() {
        Map<DecisionStatus, Long> counts = new EnumMap<>(DecisionStatus.class);
        for (DecisionStatus s : DecisionStatus.values()) {
            counts.put(s, 0L);
        }
        List<Object[]> rows = repository.countByStatus();
        for (Object[] row : rows) {
            counts.put((DecisionStatus) row[0], (Long) row[1]);
        }
        Map<String, Long> result = new LinkedHashMap<>();
        counts.forEach((k, v) -> result.put(k.name(), v));
        result.put("TOTAL", repository.count());
        return result;
    }

    private Decision find(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Decision not found with id " + id));
    }

    private void apply(Decision d, DecisionRequest r) {
        d.setTitle(r.title().trim());
        d.setDescription(r.description());
        d.setCategory(r.category());
        d.setOptionsConsidered(r.optionsConsidered());
        d.setChosenOption(r.chosenOption());
        d.setRationale(r.rationale());
        d.setExpectedOutcome(r.expectedOutcome());
        d.setConfidenceLevel(r.confidenceLevel());
        d.setDecisionDate(r.decisionDate());
        d.setReviewDate(r.reviewDate());
        if (r.status() != null) {
            d.setStatus(r.status());
        } else if (d.getStatus() == null) {
            d.setStatus(DecisionStatus.PENDING);
        }
    }
}
