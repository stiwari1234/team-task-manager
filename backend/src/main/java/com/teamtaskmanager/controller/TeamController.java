package com.teamtaskmanager.controller;

import com.teamtaskmanager.dto.UserSummaryResponse;
import com.teamtaskmanager.service.TeamService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/team")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public List<UserSummaryResponse> getTeam() {
        return teamService.getTeamMembers();
    }
}
