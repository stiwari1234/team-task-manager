package com.teamtaskmanager.service;

import com.teamtaskmanager.dto.UserSummaryResponse;
import com.teamtaskmanager.repository.AppUserRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TeamService {

    private final AppUserRepository userRepository;
    private final TaskManagerMapper mapper;

    public TeamService(AppUserRepository userRepository, TaskManagerMapper mapper) {
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<UserSummaryResponse> getTeamMembers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(user -> user.getFullName().toLowerCase()))
                .map(mapper::toUserSummary)
                .toList();
    }
}
