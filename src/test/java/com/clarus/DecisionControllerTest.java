package com.clarus;

import com.clarus.repository.DecisionRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class DecisionControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired DecisionRepository repository;

    @BeforeEach
    void clean() {
        repository.deleteAll();
    }

    private long createDecision(String title) throws Exception {
        String body = mapper.writeValueAsString(Map.of(
                "title", title,
                "category", "Career",
                "chosenOption", "Accept offer",
                "confidenceLevel", 8));
        String json = mvc.perform(post("/api/decisions")
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andReturn().getResponse().getContentAsString();
        JsonNode node = mapper.readTree(json);
        return node.get("id").asLong();
    }

    @Test
    void createAndGet() throws Exception {
        long id = createDecision("Change jobs?");
        mvc.perform(get("/api/decisions/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Change jobs?"))
                .andExpect(jsonPath("$.status").value("PENDING"));
    }

    @Test
    void createWithoutTitleReturns400() throws Exception {
        mvc.perform(post("/api/decisions")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"category\":\"x\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.title").exists());
    }

    @Test
    void updateDecision() throws Exception {
        long id = createDecision("Buy a car");
        String body = mapper.writeValueAsString(Map.of("title", "Buy a used car", "status", "DECIDED"));
        mvc.perform(put("/api/decisions/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Buy a used car"))
                .andExpect(jsonPath("$.status").value("DECIDED"));
    }

    @Test
    void reviewDecision() throws Exception {
        long id = createDecision("Move cities");
        String body = mapper.writeValueAsString(Map.of(
                "actualOutcome", "Went well", "lessonsLearned", "Plan earlier", "outcomeRating", 4));
        mvc.perform(patch("/api/decisions/{id}/review", id)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REVIEWED"))
                .andExpect(jsonPath("$.outcomeRating").value(4));
    }

    @Test
    void listWithFilters() throws Exception {
        createDecision("Learn Rust");
        createDecision("Learn Go");
        mvc.perform(get("/api/decisions").param("keyword", "rust"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));
        mvc.perform(get("/api/decisions").param("category", "career"))
                .andExpect(jsonPath("$.totalElements").value(2));
    }

    @Test
    void deleteDecision() throws Exception {
        long id = createDecision("Temp");
        mvc.perform(delete("/api/decisions/{id}", id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/decisions/{id}", id)).andExpect(status().isNotFound());
    }

    @Test
    void statsEndpoint() throws Exception {
        createDecision("One");
        mvc.perform(get("/api/decisions/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.PENDING").value(1))
                .andExpect(jsonPath("$.TOTAL").value(1));
    }

    @Test
    void invalidStatusParamReturns400() throws Exception {
        mvc.perform(get("/api/decisions").param("status", "NOPE"))
                .andExpect(status().isBadRequest());
    }
}
