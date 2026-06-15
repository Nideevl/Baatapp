package com.nideev.Baatapp.repository;

import com.nideev.Baatapp.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {
    @Query("SELECT c FROM Conversation c JOIN c.members m WHERE m.id = :userId")
    List<Conversation> findByUserId(Long userId);

    @Query("SELECT c FROM Conversation c JOIN c.members u1 JOIN c.members u2 " +
            "WHERE c.isGroup = false AND " +
            "((u1.username = :user1 AND u2.username = :user2) OR " +
            "(u1.username = :user2 AND u2.username = :user1))")
    Conversation findOneToOneConversation(@Param("user1") String user1, @Param("user2") String user2);
}