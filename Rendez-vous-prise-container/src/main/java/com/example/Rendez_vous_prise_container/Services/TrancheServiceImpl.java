package com.example.Rendez_vous_prise_container.Services;

import com.example.Rendez_vous_prise_container.DTOs.TrancheRequestDTO;
import com.example.Rendez_vous_prise_container.Entities.Tranche;
import com.example.Rendez_vous_prise_container.Mappers.TrancheMapper;
import com.example.Rendez_vous_prise_container.Repositories.TrancheRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TrancheServiceImpl implements TrancheService{
    private final TrancheRepository repository;
    private final TrancheMapper mapper;
    @Override
    public Tranche create(TrancheRequestDTO dto) {
        if (dto.getEndTime().isBefore(dto.getStartTime())) {
            throw new RuntimeException("End time must be after start time");
        }

        return repository.save(mapper.toEntity(dto));
    }

    @Override
    public Tranche update(Long id, TrancheRequestDTO dto) {
        Tranche existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tranche not found"));

        if (dto.getEndTime().isBefore(dto.getStartTime())) {
            throw new RuntimeException("End time must be after start time");
        }

        existing.setStartTime(dto.getStartTime());
        existing.setEndTime(dto.getEndTime());
        existing.setQuota(dto.getQuota());

        return repository.save(existing);
    }

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Override
    public List<Tranche> getAll() {
        return repository.findAll();
    }

    @Override
    public Tranche getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tranche not found"));
    }
}
