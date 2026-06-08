package com.poultrybook.service;

import com.poultrybook.domain.FlockBatch;
import com.poultrybook.domain.MortalityLog;
import com.poultrybook.domain.User;
import com.poultrybook.repository.FlockBatchRepository;
import com.poultrybook.repository.MortalityLogRepository;
import com.poultrybook.web.ApiException;
import com.poultrybook.web.dto.FlockDtos.FlockRequest;
import com.poultrybook.web.dto.FlockDtos.MortalityRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FlockService {

    private final FlockBatchRepository flockRepo;
    private final MortalityLogRepository mortalityRepo;

    public FlockService(FlockBatchRepository flockRepo, MortalityLogRepository mortalityRepo) {
        this.flockRepo = flockRepo;
        this.mortalityRepo = mortalityRepo;
    }

    public List<FlockBatch> listForUser(User user) {
        return flockRepo.findByUserIdOrderByStartDateDesc(user.getId());
    }

    public int totalMortality(Long flockId) {
        return mortalityRepo.totalMortalityForFlock(flockId);
    }

    public FlockBatch get(User user, Long id) {
        FlockBatch f = flockRepo.findById(id).orElseThrow(() -> ApiException.notFound("Flock not found"));
        if (!f.getUser().getId().equals(user.getId())) throw ApiException.forbidden("Not your flock");
        return f;
    }

    public FlockBatch create(User user, FlockRequest req) {
        return flockRepo.save(FlockBatch.builder()
                .user(user).name(req.name()).breed(req.breed())
                .initialCount(req.initialCount()).startDate(req.startDate())
                .notes(req.notes()).status(FlockBatch.FlockStatus.ACTIVE)
                .build());
    }

    public FlockBatch update(User user, Long id, FlockRequest req) {
        FlockBatch f = get(user, id);
        f.setName(req.name());
        f.setBreed(req.breed());
        f.setInitialCount(req.initialCount());
        f.setStartDate(req.startDate());
        f.setNotes(req.notes());
        return flockRepo.save(f);
    }

    public void close(User user, Long id) {
        FlockBatch f = get(user, id);
        f.setStatus(FlockBatch.FlockStatus.CLOSED);
        flockRepo.save(f);
    }

    public void delete(User user, Long id) {
        FlockBatch f = get(user, id);
        flockRepo.delete(f);
    }

    // ---- Mortality ----
    public List<MortalityLog> mortalityFor(User user, Long flockId) {
        get(user, flockId); // ownership check
        return mortalityRepo.findByFlockIdOrderByDateDesc(flockId);
    }

    @Transactional
    public MortalityLog addMortality(User user, Long flockId, MortalityRequest req) {
        FlockBatch f = get(user, flockId);
        int already = mortalityRepo.totalMortalityForFlock(flockId);
        if (already + req.count() > f.getInitialCount()) {
            throw ApiException.badRequest("Mortality exceeds the flock's bird count");
        }
        return mortalityRepo.save(MortalityLog.builder()
                .flock(f).date(req.date()).count(req.count()).cause(req.cause()).build());
    }
}
