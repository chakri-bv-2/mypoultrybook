package com.poultrybook.service;

import com.poultrybook.domain.User;
import com.poultrybook.security.AppUserDetails;
import com.poultrybook.web.ApiException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    public User require() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AppUserDetails details) {
            return details.getUser();
        }
        throw ApiException.forbidden("Not authenticated");
    }
}
