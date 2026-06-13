package com.mts.repository;

import com.mts.entity.Reward;
import com.mts.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RewardRepository extends JpaRepository<Reward, String> {
	List<Reward> findByUser(User user);
}
