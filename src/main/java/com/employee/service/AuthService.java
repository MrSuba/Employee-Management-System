package com.employee.service;

import com.employee.dao.UserDAO;
import com.employee.entity.User;
import com.employee.util.JwtUtil;
import javax.validation.Validation;
import javax.validation.Validator;
import javax.validation.ValidatorFactory;
import javax.validation.ConstraintViolation;
import java.util.Set;

public class AuthService {

    private UserDAO userDAO;
    private Validator validator;

    public AuthService() {
        this.userDAO = new UserDAO();
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        this.validator = factory.getValidator();
    }

    public User register(User user) throws Exception {
        Set<ConstraintViolation<User>> violations = validator.validate(user);
        if (!violations.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (ConstraintViolation<User> violation : violations) {
                sb.append(violation.getMessage()).append("; ");
            }
            throw new Exception("Validation failed: " + sb.toString());
        }

        if (userDAO.findByUsername(user.getUsername()) != null) {
            throw new Exception("Username already exists");
        }

        if (userDAO.findByEmail(user.getEmail()) != null) {
            throw new Exception("Email already exists");
        }

        return userDAO.save(user);
    }

    public String login(String username, String password) throws Exception {
        User user = userDAO.findByUsername(username);
        if (user == null) {
            throw new Exception("User not found");
        }

        if (!password.equals(user.getPassword())) {
            throw new Exception("Invalid password");
        }

        return JwtUtil.generateToken(username);
    }
}