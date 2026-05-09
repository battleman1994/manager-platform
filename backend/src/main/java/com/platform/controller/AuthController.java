package com.platform.controller;

import com.platform.dto.ApiResponse;
import com.platform.dto.LoginRequest;
import com.platform.entity.User;
import com.platform.service.UserService;
import com.platform.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public ApiResponse<?> login(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(), loginRequest.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtUtil.generateToken(loginRequest.getUsername());
        Map<String, String> result = new HashMap<>();
        result.put("token", token);
        return ApiResponse.success(result);
    }

    @GetMapping("/me")
    public ApiResponse<?> me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return ApiResponse.error(401, "Unauthorized");
        }
        String username = authentication.getName();
        User user = userService.lambdaQuery().eq(User::getUsername, username).one();
        if (user == null) {
            return ApiResponse.error(404, "User not found");
        }
        user.setPassword(null);
        return ApiResponse.success(user);
    }
}
