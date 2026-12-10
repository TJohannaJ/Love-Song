using Backend.Domain.Entities;
using Backend.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace Backend.Domain.Services
{
    public class MatchService
    {
        private readonly ILikeRepository _likeRepo;
        private readonly IDislikeRepository _dislikeRepo;
        private readonly IUserRepository _userRepo;
        private readonly IEmailService _emailService;

        public MatchService(ILikeRepository likeRepo, IDislikeRepository dislikeRepo, IUserRepository userRepo, IEmailService emailService) 
        {
            _likeRepo = likeRepo;
            _dislikeRepo = dislikeRepo;
            _userRepo = userRepo;
            _emailService = emailService;
        }
        public async Task LikeUser(string userId, string likedUserId)
        {
            await _dislikeRepo.UndoDislike(userId, likedUserId); 

            var existingLike = await _likeRepo.GetByUsers(userId, likedUserId); 
            if (existingLike != null) return; 

            var likedCurrentUser = await _likeRepo.GetByUsers(likedUserId, userId); 
            bool isMutual = false;

            if (likedCurrentUser != null) 
            {
                likedCurrentUser.Mutual = true; 
                await _likeRepo.AddOrUpdateAsync(likedCurrentUser); 
                isMutual = true; 
            }

            var like = new Like
            {
                UserId = userId,
                LikedUserId = likedUserId,
                Mutual = isMutual,
                CreatedAt = DateTime.UtcNow
            }; 
            await _likeRepo.AddOrUpdateAsync(like); 

            if (isMutual)
            {
                var currentUser = await _userRepo.GetUserById(userId);
                var matchedUser = await _userRepo.GetUserById(likedUserId);

                if (currentUser != null && matchedUser != null)
                {
                    _ = Task.Run(async () => await _emailService.SendMatchNotificationAsync(
                        currentUser.Email, 
                        currentUser.FullName, 
                        matchedUser.FullName));

                    _ = Task.Run(async () => await _emailService.SendMatchNotificationAsync(
                        matchedUser.Email, 
                        matchedUser.FullName, 
                        currentUser.FullName));
                }
            }
        }
        public async Task DislikeUser(string userId, string dislikedUserId)
        {
            var existingDislike = await _dislikeRepo.GetByUsers(userId, dislikedUserId);
            if (existingDislike != null) return;
            var dislike = new Dislike
            {
                UserId = userId,
                DislikedUserId = dislikedUserId,
                CreatedAt = DateTime.UtcNow
            };
            await _dislikeRepo.AddOrUpdateAsync(dislike);

            await _likeRepo.UndoLike(userId, dislikedUserId);
        }

        public async Task UndoLike(string userId, string likedUserId)
        {
            await _likeRepo.UndoLike(userId, likedUserId);
        }

        public async Task UndoDislike(string userId, string dislikedUserId)
        {
            await _dislikeRepo.UndoDislike(userId, dislikedUserId);
        }

        public async Task<List<User>> GetMatchesForUserAsync(string userId)
        {
            var currentUser = await _userRepo.GetUserById(userId);
            if (currentUser == null) return new List<User>();
            var likedMutualUserIds = await _likeRepo.GetLikedMutualUsersById(userId);
            return await _userRepo.GetMatchesForUser(currentUser, likedMutualUserIds);
        }
    }
}
