package com.clarus.repository;

import com.clarus.model.Decision;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DecisionRepository extends JpaRepository<Decision, Long>, JpaSpecificationExecutor<Decision> {

    @Query("SELECT d.status, COUNT(d) FROM Decision d GROUP BY d.status")
    List<Object[]> countByStatus();
}
