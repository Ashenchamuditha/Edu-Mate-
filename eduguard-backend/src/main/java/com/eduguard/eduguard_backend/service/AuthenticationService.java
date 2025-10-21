package com.eduguard.eduguard_backend.service;

import com.eduguard.eduguard_backend.model.*;
import com.eduguard.eduguard_backend.repository.*;
import com.eduguard.eduguard_backend.requests.AuthenticationRequest;
import com.eduguard.eduguard_backend.requests.RegistrationRequest;
import com.eduguard.eduguard_backend.responses.AuthenticationResponse;
import com.eduguard.eduguard_backend.responses.RegisterResponse;
import com.eduguard.eduguard_backend.enums.TokenType;
import com.eduguard.eduguard_backend.enums.UserRole;

import com.eduguard.eduguard_backend.utils.FileUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;

import java.util.Optional;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final ConfirmationTokenService confirmationTokenService;
    private final UserService userService;
    private final EmailSender emailSender;
    private final TokenRepository tokenRepository;
    private final StudentRepository attendeeRepository;
    private final LecturerRepository lecturerRepository;


    private final LecturerInvitationRepository lecturerInvitationRepository;


    private User user;


    //TEST UPDATE
    @Transactional
    public RegisterResponse register(@ModelAttribute RegistrationRequest request, boolean preVerified) {

        var response = new RegisterResponse();
        System.out.println("Registration request: " + request);

        if (userService.findByEmail(request.getEmail()).isPresent()) {
            response.addError("email", "Email is already taken");
        }

        if (response.checkValidity(request)) {
//
            User savedUser = null;
            if (request.getRole().equals(UserRole.STUDENT)) {
                Student candidate = Student.builder()
                        .email(request.getEmail())
                        .username(request.getEmail())
                        .password(passwordEncoder.encode(request.getPassword()))
                        .firstName(request.getFirstName())
                        .lastName(request.getLastName())
                        .bio(request.getBio())
                        .contactNo(request.getContactNo())
                        .role(UserRole.STUDENT)
                        .enabled(false)
                        .locked(false)
                        .verified(true)
                        .build();
                savedUser = attendeeRepository.save(candidate);
            }
            else if(request.getRole().equals(UserRole.LECTURER)){
                Optional<LecturerInvitation> lecturerInvitation = lecturerInvitationRepository.findByToken(request.getToken());
                Lecturer newLecturer = Lecturer.builder()
                        .email(request.getEmail())
                        .username(request.getEmail())
                        .password(passwordEncoder.encode(request.getPassword()))
                        .firstName(request.getFirstName())
                        .lastName(request.getLastName())
                        .bio(request.getBio())
                        .contactNo(request.getContactNo())
                        .role(UserRole.LECTURER)
                        .enabled(false)
                        .locked(false)
                        .verified(true)

                        .build();
                savedUser = lecturerRepository.save(newLecturer);


                // Mark the invitation as accepted
                lecturerInvitation.ifPresent(invitation -> {
                    invitation.setAccepted(true);
                    lecturerInvitationRepository.save(invitation);
                });

            } else if(request.getRole().equals(UserRole.ADMIN)){
                Admin admin = Admin.builder()
                        .email(request.getEmail())
                        .username(request.getEmail())
                        .password(passwordEncoder.encode(request.getPassword()))
                        .firstName(request.getFirstName())
                        .lastName(request.getLastName())
                        .contactNo(request.getContactNo())
                        .role(UserRole.ADMIN)
                        .enabled(false)
                        .locked(false)
                        .verified(true)
                        .build();
                savedUser = userRepository.save(admin);
            }

            String token = UUID.randomUUID().toString();

            ConfirmationToken confirmationToken = new ConfirmationToken(
                    token,
                    LocalDateTime.now(),
                    LocalDateTime.now().plusMinutes(15),
                    savedUser
            );
            confirmationTokenService.saveConfirmationToken(confirmationToken);

            // TODO: Send email
            String link = "http://localhost:8080/api/v1/auth/confirm?token=" + token;

            // Log the confirmation link
            log.info("Confirmation link: {}", link);

            emailSender.send(
                    request.getEmail(),
                    buildEmail(request.getEmail(), link)
            );

            //TODO: save jwt token
            var jwtToken = jwtService.generateToken(savedUser);
            var refreshToken = jwtService.generateRefreshToken(savedUser);
            saveUserToken(savedUser, jwtToken);

            //TODO: set response
            response.setLoggedUser(savedUser);
            response.setRole(savedUser.getRole());
            response.setAccessToken(jwtToken);
            response.setRefreshToken(refreshToken);
            response.setSuccess(true);
        } else {
            response.setSuccess(false);
            response.setErrorMessage(
                    "Something went wrong please try again");
        }

        return response;

    }

    private void saveUserToken(User user, String jwtToken) {
        var token = Token.builder().user(user).token(jwtToken)
                .tokenType(TokenType.BEARER)
                .revoked(false)
                .expired(false).build();
        tokenRepository.save(token);
    }

    @Transactional
    public String confirmToken(String token) {
        ConfirmationToken confirmationToken = confirmationTokenService
                .getToken(token)
                .orElseThrow(() ->
                        new IllegalStateException("token not found"));

        if (confirmationToken.getConfirmedAt() != null) {
            throw new IllegalStateException("email already confirmed");
        }

        LocalDateTime expiredAt = confirmationToken.getExpiresAt();

        if (expiredAt.isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("token expired");
        }

        confirmationTokenService.setConfirmedAt(token);
        userService.enableUser(
                confirmationToken.getUser().getEmail()
        );
        return "confirmed";
    }


    private String buildEmail(String name, String link) {
        return "Hi " + name + ",\n\n" +
                "Thank you for registering. Please click on the link below to activate your account:\n\n" +
                link + "\n\n" +
                "The link will expire in 15 minutes.\n\n" +
                "See you soon.";
    }


    public AuthenticationResponse authenticate(AuthenticationRequest request) {

        var response = new AuthenticationResponse();
        var user = userService.findByEmail(request.getEmail()).orElse(null);

        if (user == null) {
            response.setSuccess(false);
            response.addError("email", "Email does not exist");
        } else if (!user.isEnabled()) {
            response.setSuccess(false);
            response.addError("email", "Email is not verified");
        } else if (!user.isVerified()) {
            response.setSuccess(false);
            response.addError("email",
                    "your account has not been approved by an admin yet.");
        } else if (!passwordEncoder.matches(request.getPassword(),
                user.getPassword())) {
            response.setSuccess(false);
            response.addError("password", "Password is incorrect");
        } else {
            try {
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail(),
                                request.getPassword()
                        )
                );
//              update last_login
                userRepository.updateLastLogin(user.getId());

                revokeAllUserTokens(user);
                var jwtToken = jwtService.generateToken(user);
                var refreshToken = jwtService.generateRefreshToken(user);
                saveUserToken(user, jwtToken);
                response.setSuccess(true);
                response.setAccessToken(jwtToken);
                response.setRefreshToken(refreshToken);
                response.setId(user.getId());
                response.setEmail(user.getEmail());
                response.setUserName(user.getUsername());
                response.setRole(user.getRole());
                response.setFirstName(
                        user instanceof Student ? ((Student) user).getFirstName() :
                                        user instanceof Admin ? ((Admin) user).getFirstName() :
                                                user instanceof Lecturer ? ((Lecturer) user).getFirstName() : null
                );

                response.setLastName(
                        user instanceof Student ? ((Student) user).getLastName() :
                                user instanceof Lecturer ? ((Lecturer) user).getLastName() : null
                );


            } catch (Exception e) {
                response.setSuccess(false);
                response.addError("auth", "Authentication failed");
            }
        }

        return response;
    }

    private void revokeAllUserTokens(User user) {
        var validUserTokens = tokenRepository.findAllValidTokenByUser(
                user.getId());
        if (validUserTokens.isEmpty())
            return;
        validUserTokens.forEach(token -> {
            token.setExpired(true);
            token.setRevoked(true);
        });
        tokenRepository.saveAll(validUserTokens);
    }

}
