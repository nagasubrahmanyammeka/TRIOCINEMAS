package com.klu.userservice.repository;

import com.klu.userservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.role = :role1 OR u.role = :role2 OR u.role = :role3")
    List<User> findByRoleAliases(@Param("role1") String role1, @Param("role2") String role2, @Param("role3") String role3);

    default List<User> findManagers() {
        return findByRoleAliases("ROLE_MANAGER", "MANAGER", "THEATER_MANAGER");
    }

    default List<User> findStandardUsers() {
        return findByRoleAliases("ROLE_USER", "USER", "CUSTOMER");
    }
}
