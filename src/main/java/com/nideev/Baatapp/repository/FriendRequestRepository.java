package com.nideev.Baatapp.repository;

import com.nideev.Baatapp.entity.FriendRequest;
import com.nideev.Baatapp.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface FriendRequestRepository extends JpaRepository<FriendRequest, Long> {

    Optional<FriendRequest> findByRequesterAndReceiver(User requester, User receiver);

    List<FriendRequest> findByReceiverAndStatus(User receiver, FriendRequest.RequestStatus status);

    // Get friend requests where user is requester and status is ACCEPTED
    @Query("SELECT fr.receiver FROM FriendRequest fr WHERE fr.requester = :user AND fr.status = :status")
    List<User> findAcceptedFriendsAsRequester(@Param("user") User user, @Param("status") FriendRequest.RequestStatus status);

    // Get friend requests where user is receiver and status is ACCEPTED
    @Query("SELECT fr.requester FROM FriendRequest fr WHERE fr.receiver = :user AND fr.status = 'ACCEPTED'")
    List<User> findAcceptedFriendsAsReceiver(@Param("user") User user, @Param("status") FriendRequest.RequestStatus status);

    Optional<FriendRequest> findByRequesterAndReceiverAndStatus(User requester, User receiver, FriendRequest.RequestStatus status);
}