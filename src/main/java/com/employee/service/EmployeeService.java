package com.employee.service;

import com.employee.dao.EmployeeDAO;
import com.employee.entity.Employee;
import javax.validation.Validation;
import javax.validation.Validator;
import javax.validation.ValidatorFactory;
import javax.validation.ConstraintViolation;
import java.util.List;
import java.util.Set;

public class EmployeeService {

    private EmployeeDAO employeeDAO;
    private Validator validator;

    public EmployeeService() {
        this.employeeDAO = new EmployeeDAO();
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        this.validator = factory.getValidator();
    }

    public Employee createEmployee(Employee employee) throws Exception {
        Set<ConstraintViolation<Employee>> violations = validator.validate(employee);
        if (!violations.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (ConstraintViolation<Employee> violation : violations) {
                sb.append(violation.getMessage()).append("; ");
            }
            throw new Exception("Validation failed: " + sb.toString());
        }

        return employeeDAO.save(employee);
    }

    public List<Employee> getAllEmployees() {
        return employeeDAO.getAll();
    }

    public Employee getEmployeeById(Long id) {
        return employeeDAO.getById(id);
    }

    public List<Employee> searchEmployees(String keyword) {
        return employeeDAO.search(keyword);
    }

    public Employee updateEmployee(Employee employee) throws Exception {
        Employee existing = employeeDAO.getById(employee.getId());
        if (existing == null) {
            throw new Exception("Employee not found with id: " + employee.getId());
        }

        Set<ConstraintViolation<Employee>> violations = validator.validate(employee);
        if (!violations.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (ConstraintViolation<Employee> violation : violations) {
                sb.append(violation.getMessage()).append("; ");
            }
            throw new Exception("Validation failed: " + sb.toString());
        }

        return employeeDAO.update(employee);
    }

    public boolean deleteEmployee(Long id) {
        System.out.println("Service: Deleting employee with ID: " + id);
        try {
            boolean result = employeeDAO.delete(id);
            System.out.println("Service: Delete result: " + result);
            return result;
        } catch (Exception e) {
            System.out.println("Service: Error deleting employee: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}