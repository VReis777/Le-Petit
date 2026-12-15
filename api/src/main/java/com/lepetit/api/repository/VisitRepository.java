package com.lepetit.api.repository;

import com.lepetit.api.domain.Visit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface VisitRepository extends JpaRepository<Visit, Visit.VisitId> {

    boolean existsByPathAndIpHashAndDate(String path, String ipHash, LocalDate date);

    long countByDate(LocalDate date);

    @Query("select v.path, count(v) from Visit v group by v.path order by count(v) desc")
    List<Object[]> countByPath();

    @Query("select v.date, count(v) from Visit v where v.date >= :since group by v.date order by v.date")
    List<Object[]> countByDaySince(LocalDate since);
}
