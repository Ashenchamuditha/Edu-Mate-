package com.eduguard.eduguard_backend.service;

public interface EmailSender {
    void send(String to, String email);
}
