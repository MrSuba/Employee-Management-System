package com.employee.resource;

import com.employee.entity.User;
import com.employee.service.AuthService;
import javax.ws.rs.*;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.HashMap;
import java.util.Map;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthResource {

    private AuthService authService;

    public AuthResource() {
        this.authService = new AuthService();
    }

    @POST
    @Path("/register")
    public Response register(User user) {
        try {
            User registered = authService.register(user);
            registered.setPassword(null); // Don't send password back
            return Response.status(Response.Status.CREATED)
                    .entity(registered)
                    .build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(error)
                    .build();
        }
    }

    @POST
    @Path("/login")
    public Response login(Map<String, String> credentials) {
        try {
            String username = credentials.get("username");
            String password = credentials.get("password");

            String token = authService.login(username, password);

            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            response.put("message", "Login successful");

            return Response.ok(response).build();
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity(error)
                    .build();
        }
    }
}