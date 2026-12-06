package com.cezar.taskapi.dto;

import com.cezar.taskapi.model.TaskPriority;
import com.cezar.taskapi.model.TaskStatus;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.Map;

@Schema(description = "Aggregated task analytics for the authenticated user")
public record TaskStatsResponse(
        @Schema(description = "Total number of tasks", example = "8")
        long total,

        @Schema(description = "Task count grouped by workflow status")
        Map<TaskStatus, Long> byStatus,

        @Schema(description = "Task count grouped by priority level")
        Map<TaskPriority, Long> byPriority,

        @Schema(description = "Percentage of completed tasks (0.0 to 100.0)", example = "37.5")
        double completionRate,

        @Schema(description = "Count of active tasks whose due date is in the past", example = "1")
        long overdueCount
) {
}
