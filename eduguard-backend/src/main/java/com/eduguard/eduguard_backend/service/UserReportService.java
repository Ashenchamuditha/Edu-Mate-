package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.responses.RoleWiseStats;
import com.eduguard.eduguard_backend.responses.UserRegistrationStats;

import java.time.LocalDate;
import java.util.List;

public interface UserReportService {

    public List<UserRegistrationStats> getUserRegistrationsForDate();

    public List<RoleWiseStats> getRoleWisrStats();
}
