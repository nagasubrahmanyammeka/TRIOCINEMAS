package com.klu.userservice.entity;

public class Role {
    public static final String ADMIN = "ROLE_ADMIN";
    public static final String MANAGER = "ROLE_MANAGER";
    public static final String USER = "ROLE_USER";

    public static String normalizeRole(String role) {
        if (role == null) {
            return USER;
        }
        String upper = role.trim().toUpperCase();
        if (upper.equals("ADMIN") || upper.equals("ROLE_ADMIN")) {
            return ADMIN;
        } else if (upper.equals("MANAGER") || upper.equals("ROLE_MANAGER") || upper.equals("THEATER_MANAGER")) {
            return MANAGER;
        } else {
            return USER;
        }
    }
}
