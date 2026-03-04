package com.employee.resource;

import com.employee.entity.Employee;
import com.employee.service.EmployeeService;
import javax.ws.rs.*;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

@Path("/employees")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class EmployeeResource {

    private EmployeeService employeeService;

    public EmployeeResource() {
        this.employeeService = new EmployeeService();
    }

    @POST
    public Response createEmployee(Employee employee) {
        try {
            Employee created = employeeService.createEmployee(employee);
            return Response.status(Response.Status.CREATED)
                    .entity(created)
                    .build();
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(error)
                    .build();
        }
    }

    @GET
    public Response getAllEmployees() {
        List<Employee> employees = employeeService.getAllEmployees();
        return Response.ok(employees).build();
    }

    @GET
    @Path("/{id}")
    public Response getEmployeeById(@PathParam("id") Long id) {
        Employee employee = employeeService.getEmployeeById(id);
        if (employee != null) {
            return Response.ok(employee).build();
        } else {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Employee not found with id: " + id);
            return Response.status(Response.Status.NOT_FOUND)
                    .entity(error)
                    .build();
        }
    }

    @GET
    @Path("/search")
    public Response searchEmployees(@QueryParam("q") String keyword) {
        List<Employee> employees = employeeService.searchEmployees(keyword);
        return Response.ok(employees).build();
    }

    @PUT
    @Path("/{id}")
    public Response updateEmployee(@PathParam("id") Long id, Employee employee) {
        try {
            employee.setId(id);
            Employee updated = employeeService.updateEmployee(employee);
            if (updated != null) {
                return Response.ok(updated).build();
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Employee not found with id: " + id);
                return Response.status(Response.Status.NOT_FOUND)
                        .entity(error)
                        .build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(error)
                    .build();
        }
    }

    @DELETE
    @Path("/{id}")
    public Response deleteEmployee(@PathParam("id") Long id) {
        System.out.println("=== DELETE REQUEST RECEIVED FOR ID: " + id + " ===");
        try {
            boolean deleted = employeeService.deleteEmployee(id);
            System.out.println("Delete result: " + deleted);

            if (deleted) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Employee deleted successfully");
                response.put("id", String.valueOf(id));
                return Response.ok(response).build();
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Employee not found with id: " + id);
                return Response.status(Response.Status.NOT_FOUND)
                        .entity(error)
                        .build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Delete failed: " + e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity(error)
                    .build();
        }
    }
}