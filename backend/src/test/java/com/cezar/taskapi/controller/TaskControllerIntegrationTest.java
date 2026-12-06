package com.cezar.taskapi.controller;

import com.cezar.taskapi.dto.RegisterRequest;
import com.cezar.taskapi.dto.TaskRequest;
import com.cezar.taskapi.model.TaskPriority;
import com.cezar.taskapi.model.TaskStatus;
import com.cezar.taskapi.repository.TaskRepository;
import com.cezar.taskapi.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@DisplayName("Task & Health API End-to-End Integration Tests")
class TaskControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void cleanDatabase() {
        taskRepository.deleteAll();
        userRepository.deleteAll();
    }

    private String registerAndGetToken(String name, String email, String password) throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName(name);
        register.setEmail(email);
        register.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    @DisplayName("GET /api/health - Should be publicly accessible and return UP status")
    void shouldReturnPublicHealthStatus() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.service").value("task-manager-api"))
                .andExpect(jsonPath("$.javaVersion").isNotEmpty())
                .andExpect(jsonPath("$.timestamp").isNotEmpty());
    }

    @Test
    @DisplayName("GET /api/tasks - Should reject unauthenticated requests")
    void shouldRejectUnauthenticatedTaskRequests() throws Exception {
        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Full lifecycle: CRUD, search (q), filters, stats, and tenant isolation")
    void shouldSupportFullTaskLifecycleFiltersAndStats() throws Exception {
        String aliceToken = registerAndGetToken("Alice Chen", "alice@engineering.dev", "password123");
        String bobToken = registerAndGetToken("Bob Silva", "bob@engineering.dev", "password123");

        // 1. Create 3 tasks for Alice
        TaskRequest task1 = new TaskRequest();
        task1.setTitle("Optimize PostgreSQL connection pool");
        task1.setDescription("Tune HikariCP max pool size under burst traffic");
        task1.setStatus(TaskStatus.IN_PROGRESS);
        task1.setPriority(TaskPriority.URGENT);
        task1.setCategory("Database");
        task1.setDueDate(LocalDate.now().minusDays(2)); // overdue

        MvcResult createResult = mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(task1)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Optimize PostgreSQL connection pool"))
                .andExpect(jsonPath("$.category").value("Database"))
                .andExpect(jsonPath("$.dueDate").value(LocalDate.now().minusDays(2).toString()))
                .andReturn();

        long createdId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        TaskRequest task2 = new TaskRequest();
        task2.setTitle("Implement JWT refresh rotation");
        task2.setDescription("Add short-lived access tokens and rotated refresh cookies");
        task2.setStatus(TaskStatus.COMPLETED);
        task2.setPriority(TaskPriority.HIGH);
        task2.setCategory("Security");
        task2.setDueDate(LocalDate.now().plusDays(1));

        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(task2)))
                .andExpect(status().isCreated());

        TaskRequest task3 = new TaskRequest();
        task3.setTitle("Harden GitHub Actions CI pipeline");
        task3.setDescription("Cache Maven and Node modules across workflow runs");
        task3.setStatus(TaskStatus.PENDING);
        task3.setPriority(TaskPriority.MEDIUM);
        task3.setCategory("DevOps");
        task3.setDueDate(LocalDate.now().plusDays(5));

        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(task3)))
                .andExpect(status().isCreated());

        // 2. Keyword search (?q=postgres)
        mockMvc.perform(get("/api/tasks")
                        .header("Authorization", "Bearer " + aliceToken)
                        .param("q", "postgres"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].category").value("Database"));

        // 3. Combined status & priority filter
        mockMvc.perform(get("/api/tasks")
                        .header("Authorization", "Bearer " + aliceToken)
                        .param("status", "COMPLETED")
                        .param("priority", "HIGH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Implement JWT refresh rotation"));

        // 4. Stats endpoint
        mockMvc.perform(get("/api/tasks/stats")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(3))
                .andExpect(jsonPath("$.byStatus.IN_PROGRESS").value(1))
                .andExpect(jsonPath("$.byStatus.COMPLETED").value(1))
                .andExpect(jsonPath("$.byStatus.PENDING").value(1))
                .andExpect(jsonPath("$.byPriority.URGENT").value(1))
                .andExpect(jsonPath("$.completionRate").value(33.3))
                .andExpect(jsonPath("$.overdueCount").value(1));

        // 5. Cross-user isolation (Bob cannot read or delete Alice's task)
        mockMvc.perform(get("/api/tasks/" + createdId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isForbidden());

        // 6. Update Alice's task
        task1.setStatus(TaskStatus.COMPLETED);
        task1.setTitle("Optimize PostgreSQL connection pool (Done)");
        mockMvc.perform(put("/api/tasks/" + createdId)
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(task1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // 7. Delete Alice's task
        mockMvc.perform(delete("/api/tasks/" + createdId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNoContent());

        // 8. Verify deleted returns 404
        mockMvc.perform(get("/api/tasks/" + createdId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNotFound());
    }
}
