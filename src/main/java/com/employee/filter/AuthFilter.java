package com.employee.filter;

import com.employee.util.JwtUtil;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerRequestFilter;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.Provider;
import java.io.IOException;
import java.util.List;

@Provider
public class AuthFilter implements ContainerRequestFilter {

    private static final String AUTHORIZATION_HEADER = "Authorization";
    private static final String BEARER_PREFIX = "Bearer ";

    @Override
    public void filter(ContainerRequestContext requestContext) throws IOException {
        String path = requestContext.getUriInfo().getPath();
        if (path.contains("auth/login") || path.contains("auth/register")) {
            return;
        }

        List<String> authHeader = requestContext.getHeaders().get(AUTHORIZATION_HEADER);

        if (authHeader != null && !authHeader.isEmpty()) {
            String token = authHeader.get(0);
            if (token.startsWith(BEARER_PREFIX)) {
                token = token.substring(BEARER_PREFIX.length());

                try {
                    String username = JwtUtil.extractUsername(token);
                    if (username != null && !JwtUtil.isTokenExpired(token)) {
                        return;
                    }
                } catch (Exception e) {
                }
            }
        }
        requestContext.abortWith(
                Response.status(Response.Status.UNAUTHORIZED)
                        .entity("{\"error\":\"Authentication required\"}")
                        .build()
        );
    }
}