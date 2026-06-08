package com.poultrybook.web;

import com.poultrybook.domain.User;
import com.poultrybook.service.CurrentUserService;
import com.poultrybook.service.FlockService;
import com.poultrybook.web.dto.FlockDtos.*;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flocks")
public class FlockController {

    private final FlockService flockService;
    private final CurrentUserService currentUser;

    public FlockController(FlockService flockService, CurrentUserService currentUser) {
        this.flockService = flockService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<FlockResponse> list() {
        User u = currentUser.require();
        return flockService.listForUser(u).stream()
                .map(f -> FlockResponse.from(f, flockService.totalMortality(f.getId())))
                .toList();
    }

    @GetMapping("/{id}")
    public FlockResponse one(@PathVariable Long id) {
        User u = currentUser.require();
        var f = flockService.get(u, id);
        return FlockResponse.from(f, flockService.totalMortality(id));
    }

    @PostMapping
    public FlockResponse create(@Valid @RequestBody FlockRequest req) {
        User u = currentUser.require();
        var f = flockService.create(u, req);
        return FlockResponse.from(f, 0);
    }

    @PutMapping("/{id}")
    public FlockResponse update(@PathVariable Long id, @Valid @RequestBody FlockRequest req) {
        User u = currentUser.require();
        var f = flockService.update(u, id, req);
        return FlockResponse.from(f, flockService.totalMortality(id));
    }

    @PostMapping("/{id}/close")
    public void close(@PathVariable Long id) {
        flockService.close(currentUser.require(), id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        flockService.delete(currentUser.require(), id);
    }

    // ---- Mortality ----
    @GetMapping("/{id}/mortality")
    public List<MortalityResponse> mortality(@PathVariable Long id) {
        return flockService.mortalityFor(currentUser.require(), id).stream()
                .map(MortalityResponse::from).toList();
    }

    @PostMapping("/{id}/mortality")
    public MortalityResponse addMortality(@PathVariable Long id, @Valid @RequestBody MortalityRequest req) {
        return MortalityResponse.from(flockService.addMortality(currentUser.require(), id, req));
    }
}
