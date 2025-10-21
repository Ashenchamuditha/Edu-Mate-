package com.eduguard.eduguard_backend.controller;



import com.eduguard.eduguard_backend.service.AdminService;

import lombok.RequiredArgsConstructor;
import lombok.ToString;
import lombok.extern.slf4j.Slf4j;

import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Slf4j
@ToString(callSuper = true)
public class AdminController {
    private final AdminService adminService;
    

}
